using Microsoft.EntityFrameworkCore;

namespace OrderPortal.Api.Data;

public class OrderPortalDbContext(DbContextOptions<OrderPortalDbContext> options) : DbContext(options)
{
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<CustomerPrice> CustomerPrices => Set<CustomerPrice>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Customer>(e =>
        {
            e.Property(c => c.CompanyName).HasMaxLength(200).IsRequired();
            e.Property(c => c.BuyerName).HasMaxLength(200).IsRequired();
            e.HasData(SeedData.Customers);
        });

        modelBuilder.Entity<Product>(e =>
        {
            e.Property(p => p.Sku).HasMaxLength(50).IsRequired();
            e.Property(p => p.Name).HasMaxLength(200).IsRequired();
            e.Property(p => p.Unit).HasMaxLength(50).IsRequired();
            e.HasIndex(p => p.Sku).IsUnique();
            e.HasData(SeedData.Products);
        });

        modelBuilder.Entity<CustomerPrice>(e =>
        {
            // One price per customer per product.
            e.HasKey(cp => new { cp.CustomerId, cp.ProductId });
            e.Property(cp => cp.Price).HasColumnType("decimal(18,2)");
            e.HasOne(cp => cp.Customer).WithMany(c => c.Prices)
                .HasForeignKey(cp => cp.CustomerId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(cp => cp.Product).WithMany(p => p.Prices)
                .HasForeignKey(cp => cp.ProductId).OnDelete(DeleteBehavior.Restrict);
            e.HasData(SeedData.CustomerPrices);
        });
    }
}
