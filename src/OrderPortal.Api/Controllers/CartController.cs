using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderPortal.Api.Data;
using OrderPortal.Api.Orders;

namespace OrderPortal.Api.Controllers;

[ApiController]
[Route("api/customers/{customerId:int}/cart")]
public class CartController(OrderPortalDbContext db) : ControllerBase
{
    private const int MaxSkuLength = 50;

    /// <summary>
    /// Prices a cart from the customer's own price list. Nothing is saved.
    /// The request carries only sku and quantity: the server decides every price.
    /// </summary>
    [HttpPost("quote")]
    public async Task<ActionResult<CartQuote>> Quote(
        int customerId, CartQuoteRequest request, CancellationToken cancellationToken)
    {
        var customerExists = await db.Customers.AnyAsync(c => c.Id == customerId, cancellationToken);
        if (!customerExists)
        {
            return NotFound();
        }

        var lines = request.Lines;
        if (lines is null)
        {
            return Invalid("The request must contain a list of cart lines.");
        }

        if (lines.Count == 0)
        {
            return new CartQuote([], 0m);
        }

        // Checks that need no database. The first problem found is reported.
        var seen = new HashSet<string>(StringComparer.Ordinal);
        for (var i = 0; i < lines.Count; i++)
        {
            var line = lines[i];
            if (line is null || string.IsNullOrWhiteSpace(line.Sku))
            {
                return Invalid($"Line {i + 1}: a product code (sku) is required.");
            }

            var shownSku = Shown(line.Sku);
            var quantityProblem = QuantityRule.Check(line.Quantity, i + 1, shownSku);
            if (quantityProblem is not null)
            {
                return Invalid(quantityProblem);
            }

            if (!seen.Add(line.Sku))
            {
                return Invalid($"Product '{shownSku}' appears more than once. Combine it into one line.");
            }
        }

        // Look up the products, then this customer's prices for them. Sku matching is exact (case too).
        var skus = lines.Select(l => l!.Sku!).ToList();
        var productBySku = (await db.Products.AsNoTracking()
                .Where(p => skus.Contains(p.Sku))
                .ToListAsync(cancellationToken))
            .ToDictionary(p => p.Sku, StringComparer.Ordinal);

        var productIds = productBySku.Values.Select(p => p.Id).ToList();
        var priceByProductId = await db.CustomerPrices.AsNoTracking()
            .Where(cp => cp.CustomerId == customerId && productIds.Contains(cp.ProductId))
            .ToDictionaryAsync(cp => cp.ProductId, cp => cp.Price, cancellationToken);

        var quoteLines = new List<CartQuoteLine>();
        foreach (var line in lines)
        {
            if (!productBySku.TryGetValue(line!.Sku!, out var product))
            {
                return Invalid($"Unknown product code '{Shown(line.Sku!)}'.");
            }

            if (!priceByProductId.TryGetValue(product.Id, out var unitPrice))
            {
                return Invalid($"Product '{product.Sku}' is not on this customer's price list.");
            }

            // The quantity was checked above: it is a whole number from 1 to 999.
            var quantity = (int)line.Quantity;
            quoteLines.Add(new CartQuoteLine(
                product.Sku, product.Name, product.Unit, unitPrice, quantity, unitPrice * quantity));
        }

        return new CartQuote(quoteLines, quoteLines.Sum(l => l.LineTotal));
    }

    private ObjectResult Invalid(string message) =>
        Problem(title: "The cart cannot be priced", detail: message, statusCode: StatusCodes.Status400BadRequest);

    // Echo the sku as sent, but never more than a sku can be long.
    private static string Shown(string sku) => sku.Length > MaxSkuLength ? sku[..MaxSkuLength] + "…" : sku;
}

// No price anywhere in the request: the server decides the price.
public record CartQuoteRequest(List<CartLineRequest?>? Lines);

// Quantity is read as a decimal so that 2.5 reaches QuantityRule and gets a clear message.
public record CartLineRequest(string? Sku, decimal Quantity);

public record CartQuote(List<CartQuoteLine> Lines, decimal Total);

public record CartQuoteLine(string Sku, string Name, string Unit, decimal UnitPrice, int Quantity, decimal LineTotal);
