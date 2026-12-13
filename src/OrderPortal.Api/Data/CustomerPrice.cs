namespace OrderPortal.Api.Data;

/// <summary>One price for one product, for one customer.</summary>
public class CustomerPrice
{
    public int CustomerId { get; set; }
    public int ProductId { get; set; }
    public decimal Price { get; set; }

    public Customer Customer { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
