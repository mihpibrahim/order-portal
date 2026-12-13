namespace OrderPortal.Api.Data;

public class Customer
{
    public int Id { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string BuyerName { get; set; } = string.Empty;

    public List<CustomerPrice> Prices { get; set; } = [];
}
