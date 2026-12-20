namespace OrderPortal.Api.Orders;

/// <summary>The one place that says what a cart line's quantity may be. US-03 reuses it.</summary>
public static class QuantityRule
{
    public const int Min = 1;
    public const int Max = 999;

    /// <summary>Returns a plain message if the quantity is not allowed, or null if it is fine.</summary>
    public static string? Check(decimal quantity, int lineNumber, string sku) =>
        quantity == decimal.Truncate(quantity) && quantity >= Min && quantity <= Max
            ? null
            : $"Line {lineNumber}: quantity for '{sku}' must be a whole number from {Min} to {Max}.";
}
