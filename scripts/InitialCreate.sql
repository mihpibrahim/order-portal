IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211103715_InitialCreate'
)
BEGIN
    CREATE TABLE [Customers] (
        [Id] int NOT NULL IDENTITY,
        [CompanyName] nvarchar(200) NOT NULL,
        [BuyerName] nvarchar(200) NOT NULL,
        CONSTRAINT [PK_Customers] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211103715_InitialCreate'
)
BEGIN
    CREATE TABLE [Products] (
        [Id] int NOT NULL IDENTITY,
        [Sku] nvarchar(50) NOT NULL,
        [Name] nvarchar(200) NOT NULL,
        [Unit] nvarchar(50) NOT NULL,
        CONSTRAINT [PK_Products] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211103715_InitialCreate'
)
BEGIN
    CREATE TABLE [CustomerPrices] (
        [CustomerId] int NOT NULL,
        [ProductId] int NOT NULL,
        [Price] decimal(18,2) NOT NULL,
        CONSTRAINT [PK_CustomerPrices] PRIMARY KEY ([CustomerId], [ProductId]),
        CONSTRAINT [FK_CustomerPrices_Customers_CustomerId] FOREIGN KEY ([CustomerId]) REFERENCES [Customers] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_CustomerPrices_Products_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [Products] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211103715_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'BuyerName', N'CompanyName') AND [object_id] = OBJECT_ID(N'[Customers]'))
        SET IDENTITY_INSERT [Customers] ON;
    EXEC(N'INSERT INTO [Customers] ([Id], [BuyerName], [CompanyName])
    VALUES (1, N''Buyer A'', N''Crescent Traders''),
    (2, N''Buyer B'', N''Blue Harbor Mart''),
    (3, N''Buyer C'', N''Northside Supplies'')');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'BuyerName', N'CompanyName') AND [object_id] = OBJECT_ID(N'[Customers]'))
        SET IDENTITY_INSERT [Customers] OFF;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211103715_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Name', N'Sku', N'Unit') AND [object_id] = OBJECT_ID(N'[Products]'))
        SET IDENTITY_INSERT [Products] ON;
    EXEC(N'INSERT INTO [Products] ([Id], [Name], [Sku], [Unit])
    VALUES (1, N''Basmati Rice'', N''RICE-5KG'', N''5 kg bag''),
    (2, N''Cooking Oil'', N''OIL-3L'', N''3 litre tin''),
    (3, N''White Sugar'', N''SUGAR-1KG'', N''1 kg pack''),
    (4, N''Black Tea'', N''TEA-950G'', N''950 g box''),
    (5, N''Wheat Flour'', N''FLOUR-10KG'', N''10 kg bag'')');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Name', N'Sku', N'Unit') AND [object_id] = OBJECT_ID(N'[Products]'))
        SET IDENTITY_INSERT [Products] OFF;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211103715_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'CustomerId', N'ProductId', N'Price') AND [object_id] = OBJECT_ID(N'[CustomerPrices]'))
        SET IDENTITY_INSERT [CustomerPrices] ON;
    EXEC(N'INSERT INTO [CustomerPrices] ([CustomerId], [ProductId], [Price])
    VALUES (1, 1, 2450.0),
    (1, 2, 1890.0),
    (1, 3, 165.0),
    (1, 4, 1320.0),
    (1, 5, 1150.0),
    (2, 1, 2390.0),
    (2, 2, 1850.0),
    (2, 3, 160.0),
    (2, 4, 1290.0),
    (2, 5, 1120.0),
    (3, 1, 2500.0),
    (3, 2, 1920.0),
    (3, 3, 170.0),
    (3, 4, 1350.0),
    (3, 5, 1180.0)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'CustomerId', N'ProductId', N'Price') AND [object_id] = OBJECT_ID(N'[CustomerPrices]'))
        SET IDENTITY_INSERT [CustomerPrices] OFF;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211103715_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_CustomerPrices_ProductId] ON [CustomerPrices] ([ProductId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211103715_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Products_Sku] ON [Products] ([Sku]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211103715_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261211103715_InitialCreate', N'10.0.16');
END;

COMMIT;
GO

