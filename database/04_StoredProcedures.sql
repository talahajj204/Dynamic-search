USE DynamicSearchDB;
GO

-- 1. Customer Search
CREATE OR ALTER PROCEDURE dbo.sp_SearchCustomers
    @Name NVARCHAR(100) = NULL,
    @City NVARCHAR(100) = NULL,
    @IsActive BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT CustomerId, CustomerName, Email,
           Phone, City, IsActive
    FROM dbo.Customers
    WHERE (@Name IS NULL OR CustomerName LIKE '%' + @Name + '%')
      AND (@City IS NULL OR City = @City)
      AND (@IsActive IS NULL OR IsActive = @IsActive)
    ORDER BY CustomerId;
END;
GO

-- 2. Sales Report
CREATE OR ALTER PROCEDURE dbo.sp_SearchSales
    @FromDate DATE = NULL,
    @ToDate DATE = NULL,
    @CustomerId INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT s.SaleId AS InvoiceId,
           c.CustomerName,
           s.SaleDate,
           SUM(sd.Quantity * sd.UnitPrice) AS TotalAmount
    FROM dbo.Sales s
    INNER JOIN dbo.Customers c
        ON s.CustomerId = c.CustomerId
    INNER JOIN dbo.SaleDetails sd
        ON s.SaleId = sd.SaleId
    WHERE (@FromDate IS NULL OR CAST(s.SaleDate AS DATE) >= @FromDate)
      AND (@ToDate IS NULL OR CAST(s.SaleDate AS DATE) <= @ToDate)
      AND (@CustomerId IS NULL OR s.CustomerId = @CustomerId)
    GROUP BY s.SaleId, c.CustomerName, s.SaleDate
    ORDER BY s.SaleId;
END;
GO

-- 3. Inventory Search
CREATE OR ALTER PROCEDURE dbo.sp_SearchInventory
    @CategoryId INT = NULL,
    @MinQuantity INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT p.ProductId,
           p.ProductName,
           c.CategoryName,
           p.Price,
           p.Quantity
    FROM dbo.Products p
    INNER JOIN dbo.Categories c
        ON p.CategoryId = c.CategoryId
    WHERE (@CategoryId IS NULL OR p.CategoryId = @CategoryId)
      AND (@MinQuantity IS NULL OR p.Quantity >= @MinQuantity)
    ORDER BY p.ProductId;
END;
GO

-- 4. Customers Lookup
CREATE OR ALTER PROCEDURE dbo.sp_GetCustomers
AS
BEGIN
    SET NOCOUNT ON;

    SELECT CustomerId AS Value,
           CustomerName AS Label
    FROM dbo.Customers
    ORDER BY CustomerName;
END;
GO

-- 5. Categories Lookup
CREATE OR ALTER PROCEDURE dbo.sp_GetCategories
AS
BEGIN
    SET NOCOUNT ON;

    SELECT CategoryId AS Value,
           CategoryName AS Label
    FROM dbo.Categories
    ORDER BY CategoryName;
END;
GO

-- 6. Cities Lookup
CREATE OR ALTER PROCEDURE dbo.sp_GetCities
AS
BEGIN
    SET NOCOUNT ON;

    SELECT DISTINCT City AS Value,
                    City AS Label
    FROM dbo.Customers
    WHERE City IS NOT NULL
    ORDER BY City;
END;
GO
