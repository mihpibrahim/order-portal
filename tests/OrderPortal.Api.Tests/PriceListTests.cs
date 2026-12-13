using System.Net;
using System.Net.Http.Json;
using OrderPortal.Api.Controllers;
using OrderPortal.Api.Data;

namespace OrderPortal.Api.Tests;

public class PriceListTests : IClassFixture<TestApiFactory>
{
    private readonly HttpClient _client;

    public PriceListTests(TestApiFactory factory)
    {
        _client = factory.CreateClient();
    }

    private async Task<List<PriceListItem>> GetPriceListAsync(int customerId)
    {
        var response = await _client.GetAsync($"/api/customers/{customerId}/price-list");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var items = await response.Content.ReadFromJsonAsync<List<PriceListItem>>();
        Assert.NotNull(items);
        return items;
    }

    // Acceptance criterion 1: the prices shown match my company's list.
    [Fact]
    public async Task Customer1_SeesTheirOwnPriceList()
    {
        var items = await GetPriceListAsync(1);

        Assert.Equal(["RICE-5KG", "OIL-3L", "SUGAR-1KG", "TEA-950G", "FLOUR-10KG"], items.Select(i => i.Sku));
        Assert.Equal([2450m, 1890m, 165m, 1320m, 1150m], items.Select(i => i.Price));
        Assert.Equal("Basmati Rice", items[0].Name);
        Assert.Equal("5 kg bag", items[0].Unit);
    }

    [Fact]
    public async Task Customer2_SeesTheirOwnPriceList()
    {
        var items = await GetPriceListAsync(2);

        Assert.Equal(["RICE-5KG", "OIL-3L", "SUGAR-1KG", "TEA-950G", "FLOUR-10KG"], items.Select(i => i.Sku));
        Assert.Equal([2390m, 1850m, 160m, 1290m, 1120m], items.Select(i => i.Price));
    }

    // Acceptance criterion 2: the response never contains another customer's price.
    [Theory]
    [InlineData(1)]
    [InlineData(2)]
    [InlineData(3)]
    public async Task Response_NeverContainsAnotherCustomersPrice(int customerId)
    {
        var items = await GetPriceListAsync(customerId);
        var productIdBySku = SeedData.Products.ToDictionary(p => p.Sku, p => p.Id);

        Assert.Equal(SeedData.Products.Length, items.Count);
        foreach (var item in items)
        {
            var productId = productIdBySku[item.Sku];
            var othersPricesForThisProduct = SeedData.CustomerPrices
                .Where(cp => cp.CustomerId != customerId && cp.ProductId == productId)
                .Select(cp => cp.Price);

            Assert.DoesNotContain(item.Price, othersPricesForThisProduct);
        }
    }

    [Fact]
    public async Task UnknownCustomer_Returns404()
    {
        var response = await _client.GetAsync("/api/customers/999/price-list");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
