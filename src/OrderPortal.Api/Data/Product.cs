namespace OrderPortal.Api.Data;

public class Product
{
    public int Id { get; set; }
    public string Sku { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Unit { get; set; } = string.Empty;

    public List<CustomerPrice> Prices { get; set; } = [];
}
