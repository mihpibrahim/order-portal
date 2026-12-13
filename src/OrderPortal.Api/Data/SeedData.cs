namespace OrderPortal.Api.Data;

/// <summary>Made-up training data only. No real names, companies or prices.</summary>
public static class SeedData
{
    public static readonly Customer[] Customers =
    [
        new() { Id = 1, CompanyName = "Crescent Traders", BuyerName = "Buyer A" },
        new() { Id = 2, CompanyName = "Blue Harbor Mart", BuyerName = "Buyer B" },
        new() { Id = 3, CompanyName = "Northside Supplies", BuyerName = "Buyer C" },
    ];

    public static readonly Product[] Products =
    [
        new() { Id = 1, Sku = "RICE-5KG", Name = "Basmati Rice", Unit = "5 kg bag" },
        new() { Id = 2, Sku = "OIL-3L", Name = "Cooking Oil", Unit = "3 litre tin" },
        new() { Id = 3, Sku = "SUGAR-1KG", Name = "White Sugar", Unit = "1 kg pack" },
        new() { Id = 4, Sku = "TEA-950G", Name = "Black Tea", Unit = "950 g box" },
        new() { Id = 5, Sku = "FLOUR-10KG", Name = "Wheat Flour", Unit = "10 kg bag" },
    ];

    // Prices in Rs, in product order 1..5.
    private static readonly decimal[] CrescentTraders = [2450m, 1890m, 165m, 1320m, 1150m];
    private static readonly decimal[] BlueHarborMart = [2390m, 1850m, 160m, 1290m, 1120m];
    private static readonly decimal[] NorthsideSupplies = [2500m, 1920m, 170m, 1350m, 1180m];

    public static readonly CustomerPrice[] CustomerPrices =
    [
        .. PricesFor(1, CrescentTraders),
        .. PricesFor(2, BlueHarborMart),
        .. PricesFor(3, NorthsideSupplies),
    ];

    private static IEnumerable<CustomerPrice> PricesFor(int customerId, decimal[] prices) =>
        prices.Select((price, i) => new CustomerPrice
        {
            CustomerId = customerId,
            ProductId = i + 1,
            Price = price,
        });
}
