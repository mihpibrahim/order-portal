using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderPortal.Api.Data;

namespace OrderPortal.Api.Controllers;

[ApiController]
[Route("api/customers")]
public class CustomersController(OrderPortalDbContext db) : ControllerBase
{
    /// <summary>US-01: a customer's own price list. Sign-in comes later, so the id is in the route for now.</summary>
    [HttpGet("{customerId:int}/price-list")]
    public async Task<ActionResult<List<PriceListItem>>> GetPriceList(int customerId, CancellationToken cancellationToken)
    {
        var customerExists = await db.Customers.AnyAsync(c => c.Id == customerId, cancellationToken);
        if (!customerExists)
        {
            return NotFound();
        }

        // Only this customer's rows are read, so no other customer's price can appear.
        return await db.CustomerPrices
            .AsNoTracking()
            .Where(cp => cp.CustomerId == customerId)
            .OrderBy(cp => cp.ProductId)
            .Select(cp => new PriceListItem(cp.Product.Sku, cp.Product.Name, cp.Product.Unit, cp.Price))
            .ToListAsync(cancellationToken);
    }
}

public record PriceListItem(string Sku, string Name, string Unit, decimal Price);
