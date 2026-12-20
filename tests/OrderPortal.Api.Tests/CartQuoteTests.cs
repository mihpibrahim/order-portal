using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using OrderPortal.Api.Controllers;
using OrderPortal.Api.Data;

namespace OrderPortal.Api.Tests;

public class CartQuoteTests : IClassFixture<SqliteApiFactory>
{
    private readonly SqliteApiFactory _factory;
    private readonly HttpClient _client;

    public CartQuoteTests(SqliteApiFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    private static object Line(string sku, int quantity) => new { sku, quantity };

    private static Task<HttpResponseMessage> PostAsync(HttpClient client, int customerId, params object[] lines) =>
        client.PostAsJsonAsync($"/api/customers/{customerId}/cart/quote", new { lines });

    private async Task<CartQuote> QuoteAsync(int customerId, params object[] lines)
    {
        var response = await PostAsync(_client, customerId, lines);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var quote = await response.Content.ReadFromJsonAsync<CartQuote>();
        Assert.NotNull(quote);
        return quote;
    }

    private static async Task<string> ProblemDetailAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<ProblemDetails>();
        Assert.NotNull(problem?.Detail);
        return problem.Detail;
    }

    // Safety net: these tests must run on in-memory SQLite with the seed data, never on SQL Server.
    [Fact]
    public void TestDatabase_IsInMemorySqlite_WithTheSeedData()
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<OrderPortalDbContext>();

        Assert.True(db.Database.IsSqlite());
        Assert.Equal(SeedData.CustomerPrices.Length, db.CustomerPrices.Count());
    }

    // Acceptance criterion 1: the total uses that customer's price list.
    [Theory]
    [InlineData(1, 2450, 1890, 6790)]
    [InlineData(2, 2390, 1850, 6630)]
    [InlineData(3, 2500, 1920, 6920)]
    public async Task SameCart_IsPricedFromEachCustomersOwnPriceList(
        int customerId, int ricePrice, int oilPrice, int expectedTotal)
    {
        var quote = await QuoteAsync(customerId, Line("RICE-5KG", 2), Line("OIL-3L", 1));

        Assert.Equal([(decimal)ricePrice, oilPrice], quote.Lines.Select(l => l.UnitPrice));
        Assert.Equal([ricePrice * 2m, oilPrice], quote.Lines.Select(l => l.LineTotal));
        Assert.Equal(expectedTotal, quote.Total);
    }

    [Fact]
    public async Task Lines_ShowNameUnitQuantityAndLineTotal_InTheOrderSent()
    {
        var quote = await QuoteAsync(1, Line("OIL-3L", 1), Line("RICE-5KG", 3));

        Assert.Equal(["OIL-3L", "RICE-5KG"], quote.Lines.Select(l => l.Sku));
        Assert.Equal(["Cooking Oil", "Basmati Rice"], quote.Lines.Select(l => l.Name));
        Assert.Equal(["3 litre tin", "5 kg bag"], quote.Lines.Select(l => l.Unit));
        Assert.Equal([1, 3], quote.Lines.Select(l => l.Quantity));
        Assert.Equal([1890m, 7350m], quote.Lines.Select(l => l.LineTotal));
        Assert.Equal(9240m, quote.Total);
    }

    // Acceptance criterion 2: adding or removing a line changes the total correctly.
    [Fact]
    public async Task AddingAndRemovingLines_ChangesTheTotalCorrectly()
    {
        Assert.Equal(4900m, (await QuoteAsync(1, Line("RICE-5KG", 2))).Total);
        Assert.Equal(6790m, (await QuoteAsync(1, Line("RICE-5KG", 2), Line("OIL-3L", 1))).Total); // add a line
        Assert.Equal(9240m, (await QuoteAsync(1, Line("RICE-5KG", 3), Line("OIL-3L", 1))).Total); // raise a quantity
        Assert.Equal(1890m, (await QuoteAsync(1, Line("OIL-3L", 1))).Total);                      // remove a line
    }

    [Fact]
    public async Task PriceSentInTheRequest_IsIgnored()
    {
        var response = await _client.PostAsJsonAsync("/api/customers/1/cart/quote", new
        {
            lines = new[] { new { sku = "RICE-5KG", quantity = 2, price = 1m, unitPrice = 1m } },
        });

        var quote = await response.Content.ReadFromJsonAsync<CartQuote>();
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(4900m, quote!.Total);
    }

    [Fact]
    public async Task EmptyCart_HasATotalOfZero()
    {
        var quote = await QuoteAsync(1);

        Assert.Empty(quote.Lines);
        Assert.Equal(0m, quote.Total);
    }

    [Theory]
    [InlineData(1, 2450)]
    [InlineData(999, 2_447_550)]
    public async Task QuantityAtTheLimits_IsAccepted(int quantity, int expectedTotal)
    {
        var quote = await QuoteAsync(1, Line("RICE-5KG", quantity));

        Assert.Equal((decimal)expectedTotal, quote.Total);
    }

    [Fact]
    public async Task UnknownCustomer_Returns404()
    {
        var response = await PostAsync(_client, 999, Line("RICE-5KG", 1));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task UnknownSku_Returns400WithAClearMessage()
    {
        var response = await PostAsync(_client, 1, Line("RICE-5KG", 1), Line("NOPE-1", 1));

        Assert.Equal("Unknown product code 'NOPE-1'.", await ProblemDetailAsync(response));
    }

    [Fact]
    public async Task SkuInTheWrongCase_IsTreatedAsUnknown()
    {
        var response = await PostAsync(_client, 1, Line("rice-5kg", 1));

        Assert.Equal("Unknown product code 'rice-5kg'.", await ProblemDetailAsync(response));
    }

    [Fact]
    public async Task SkuWithNoPriceOnThatCustomersList_Returns400WithAClearMessage()
    {
        // Own factory: this test changes data, so it needs its own private database.
        using var factory = new SqliteApiFactory();
        factory.RemovePrice(customerId: 3, sku: "TEA-950G");
        var client = factory.CreateClient();

        var withoutPrice = await PostAsync(client, 3, Line("TEA-950G", 1));
        Assert.Equal("Product 'TEA-950G' is not on this customer's price list.", await ProblemDetailAsync(withoutPrice));

        // The same product is still priced for a customer who has it.
        var otherCustomer = await PostAsync(client, 1, Line("TEA-950G", 1));
        Assert.Equal(HttpStatusCode.OK, otherCustomer.StatusCode);
    }

    [Theory]
    [InlineData("0")]
    [InlineData("1000")]
    [InlineData("2.5")]
    public async Task QuantityOutsideTheRule_Returns400NamingTheLine(string quantity)
    {
        // Raw JSON, so 2.5 reaches the server exactly as a browser could send it.
        // The bad line is the second one, so the message must say "Line 2".
        var json = $$"""{"lines":[{"sku":"OIL-3L","quantity":1},{"sku":"RICE-5KG","quantity":{{quantity}}}]}""";
        var response = await _client.PostAsync("/api/customers/1/cart/quote",
            new StringContent(json, System.Text.Encoding.UTF8, "application/json"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("Line 2: quantity for 'RICE-5KG' must be a whole number from 1 to 999.",
            await ProblemDetailAsync(response));
    }

    [Fact]
    public async Task NegativeQuantity_Returns400NamingTheLine()
    {
        var response = await PostAsync(_client, 1, Line("RICE-5KG", -1));

        Assert.Equal("Line 1: quantity for 'RICE-5KG' must be a whole number from 1 to 999.",
            await ProblemDetailAsync(response));
    }

    [Fact]
    public async Task SameSkuTwice_Returns400WithAClearMessage()
    {
        var response = await PostAsync(_client, 1, Line("RICE-5KG", 1), Line("RICE-5KG", 2));

        Assert.Equal("Product 'RICE-5KG' appears more than once. Combine it into one line.", await ProblemDetailAsync(response));
    }

    [Fact]
    public async Task BlankSku_Returns400WithAClearMessage()
    {
        var response = await PostAsync(_client, 1, Line("RICE-5KG", 1), Line("  ", 1));

        Assert.Equal("Line 2: a product code (sku) is required.", await ProblemDetailAsync(response));
    }

    [Fact]
    public async Task MissingLinesList_Returns400WithAClearMessage()
    {
        var response = await _client.PostAsJsonAsync("/api/customers/1/cart/quote", new { });

        Assert.Equal("The request must contain a list of cart lines.", await ProblemDetailAsync(response));
    }
}
