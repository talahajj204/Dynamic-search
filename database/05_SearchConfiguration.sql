USE DynamicSearchDB;
GO

-- 1. Search Definitions

INSERT INTO SearchDefinitions
(SearchName, Description, ProcedureName, CategoryId, IsActive, DisplayOrder)
VALUES
('Customer Search', 'Search customers by name, city and status', 'dbo.sp_SearchCustomers', 1, 1, 1),
('Sales Report', 'Search sales by date and customer', 'dbo.sp_SearchSales', 2, 1, 2),
('Inventory Search', 'Search products by category and quantity', 'dbo.sp_SearchInventory', 3, 1, 3);
GO

-- 2. Search Lookups

INSERT INTO SearchLookups
(LookupName, ProcedureName, ValueField, DisplayField)
VALUES
('Customers Lookup', 'dbo.sp_GetCustomers', 'Value', 'Label'),
('Categories Lookup', 'dbo.sp_GetCategories', 'Value', 'Label'),
('Cities Lookup', 'dbo.sp_GetCities', 'Value', 'Label');
GO

-- 3. Customer Search Parameters

INSERT INTO SearchParameters
(SearchId, ParameterName, DisplayLabel, DataType,
InputType, IsRequired, Placeholder, DisplayOrder,
LookupId, SqlSize)
VALUES
(1, '@Name', 'Customer Name', 'nvarchar',
'textbox', 0, 'Enter customer name', 1, NULL, 100),

(1, '@City', 'City', 'nvarchar',
'dropdown', 0, 'Select city', 2, 3, 100),

(1, '@IsActive', 'Status', 'bit',
'dropdown', 0, 'Select status', 3, NULL, NULL);
GO

-- 4. Sales Report Parameters

INSERT INTO SearchParameters
(SearchId, ParameterName, DisplayLabel, DataType,
InputType, IsRequired, Placeholder, DisplayOrder, LookupId)
VALUES
(2, '@FromDate', 'From Date', 'date',
'datepicker', 0, 'Select start date', 1, NULL),

(2, '@ToDate', 'To Date', 'date',
'datepicker', 0, 'Select end date', 2, NULL),

(2, '@CustomerId', 'Customer', 'int',
'dropdown', 0, 'Select customer', 3, 1);
GO

-- 5. Inventory Search Parameters

INSERT INTO SearchParameters
(SearchId, ParameterName, DisplayLabel, DataType,
InputType, IsRequired, Placeholder, ValidationRules,
DisplayOrder, LookupId)
VALUES
(3, '@CategoryId', 'Category', 'int',
'dropdown', 0, 'Select category', NULL, 1, 2),

(3, '@MinQuantity', 'Minimum Quantity', 'int',
'number', 0, 'Enter minimum quantity', '{"min":0}', 2, NULL);
GO

-- 6. Customer Search Result Columns

INSERT INTO SearchResultColumns
(SearchId, ColumnName, DisplayLabel, Format, IsVisible, DisplayOrder)
VALUES
(1, 'CustomerId', 'ID', NULL, 0, 1),
(1, 'CustomerName', 'Customer Name', NULL, 1, 2),
(1, 'Email', 'Email Address', NULL, 1, 3),
(1, 'Phone', 'Phone Number', NULL, 1, 4),
(1, 'City', 'City', NULL, 1, 5),
(1, 'IsActive', 'Status', 'boolean', 1, 6);
GO

-- 7. Sales Report Result Columns

INSERT INTO SearchResultColumns
(SearchId, ColumnName, DisplayLabel, Format, IsVisible, DisplayOrder)
VALUES
(2, 'InvoiceId', 'Invoice ID', NULL, 1, 1),
(2, 'CustomerName', 'Customer Name', NULL, 1, 2),
(2, 'SaleDate', 'Sale Date', 'date', 1, 3),
(2, 'TotalAmount', 'Total Amount', 'currency', 1, 4);
GO

-- 8. Inventory Search Result Columns

INSERT INTO SearchResultColumns
(SearchId, ColumnName, DisplayLabel, Format, IsVisible, DisplayOrder)
VALUES
(3, 'ProductId', 'ID', NULL, 0, 1),
(3, 'ProductName', 'Product Name', NULL, 1, 2),
(3, 'CategoryName', 'Category', NULL, 1, 3),
(3, 'Price', 'Price', 'currency', 1, 4),
(3, 'Quantity', 'Stock Quantity', 'number', 1, 5);
GO

-- 9. Admin Permissions

INSERT INTO SearchPermissions
(SearchId, RoleId, CanExecute, CanExport)
VALUES
(1, 1, 1, 1),
(2, 1, 1, 1),
(3, 1, 1, 1);
GO

-- 10. Manager Permissions

INSERT INTO SearchPermissions
(SearchId, RoleId, CanExecute, CanExport)
VALUES
(1, 2, 1, 1),
(2, 2, 1, 1),
(3, 2, 1, 1);
GO

-- 11. Viewer Permissions

INSERT INTO SearchPermissions
(SearchId, RoleId, CanExecute, CanExport)
VALUES
(1, 3, 1, 0),
(2, 3, 1, 0),
(3, 3, 1, 0);
GO

-- 12. Approved Procedures

INSERT INTO ApprovedProcedures
(ProcedureName, ProcedureType)
VALUES
('dbo.sp_SearchCustomers', 'Search'),
('dbo.sp_SearchSales', 'Search'),
('dbo.sp_SearchInventory', 'Search'),
('dbo.sp_GetCustomers', 'Lookup'),
('dbo.sp_GetCategories', 'Lookup'),
('dbo.sp_GetCities', 'Lookup');
GO
