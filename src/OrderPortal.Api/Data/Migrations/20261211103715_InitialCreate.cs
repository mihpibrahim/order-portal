using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace OrderPortal.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Customers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CompanyName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    BuyerName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Customers", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Products",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Sku = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Unit = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Products", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "CustomerPrices",
                columns: table => new
                {
                    CustomerId = table.Column<int>(type: "int", nullable: false),
                    ProductId = table.Column<int>(type: "int", nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CustomerPrices", x => new { x.CustomerId, x.ProductId });
                    table.ForeignKey(
                        name: "FK_CustomerPrices_Customers_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CustomerPrices_Products_ProductId",
                        column: x => x.ProductId,
                        principalTable: "Products",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Customers",
                columns: new[] { "Id", "BuyerName", "CompanyName" },
                values: new object[,]
                {
                    { 1, "Buyer A", "Crescent Traders" },
                    { 2, "Buyer B", "Blue Harbor Mart" },
                    { 3, "Buyer C", "Northside Supplies" }
                });

            migrationBuilder.InsertData(
                table: "Products",
                columns: new[] { "Id", "Name", "Sku", "Unit" },
                values: new object[,]
                {
                    { 1, "Basmati Rice", "RICE-5KG", "5 kg bag" },
                    { 2, "Cooking Oil", "OIL-3L", "3 litre tin" },
                    { 3, "White Sugar", "SUGAR-1KG", "1 kg pack" },
                    { 4, "Black Tea", "TEA-950G", "950 g box" },
                    { 5, "Wheat Flour", "FLOUR-10KG", "10 kg bag" }
                });

            migrationBuilder.InsertData(
                table: "CustomerPrices",
                columns: new[] { "CustomerId", "ProductId", "Price" },
                values: new object[,]
                {
                    { 1, 1, 2450m },
                    { 1, 2, 1890m },
                    { 1, 3, 165m },
                    { 1, 4, 1320m },
                    { 1, 5, 1150m },
                    { 2, 1, 2390m },
                    { 2, 2, 1850m },
                    { 2, 3, 160m },
                    { 2, 4, 1290m },
                    { 2, 5, 1120m },
                    { 3, 1, 2500m },
                    { 3, 2, 1920m },
                    { 3, 3, 170m },
                    { 3, 4, 1350m },
                    { 3, 5, 1180m }
                });

            migrationBuilder.CreateIndex(
                name: "IX_CustomerPrices_ProductId",
                table: "CustomerPrices",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_Products_Sku",
                table: "Products",
                column: "Sku",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CustomerPrices");

            migrationBuilder.DropTable(
                name: "Customers");

            migrationBuilder.DropTable(
                name: "Products");
        }
    }
}
