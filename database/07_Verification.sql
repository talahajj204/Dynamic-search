USE DynamicSearchDB;
GO

-- 1. Verify Database

SELECT DB_NAME() AS CurrentDatabase;
GO

-- 2. Verify Tables

SELECT name AS TableName
FROM sys.tables
ORDER BY name;
GO

SELECT COUNT(*) AS TotalTables
FROM sys.tables;
GO

-- 3. Verify Stored Procedures

SELECT name AS ProcedureName
FROM sys.procedures
ORDER BY name;
GO

SELECT COUNT(*) AS TotalProcedures
FROM sys.procedures;
GO

-- 4. Verify Records

SELECT t.name AS TableName,
       SUM(p.rows) AS TotalRecords
FROM sys.tables t
INNER JOIN sys.partitions p
    ON t.object_id = p.object_id
WHERE p.index_id IN (0,1)
GROUP BY t.name
ORDER BY t.name;
GO

-- 5. Verify Search Configuration

SELECT * FROM dbo.SearchDefinitions;
SELECT * FROM dbo.SearchParameters;
SELECT * FROM dbo.SearchResultColumns;
SELECT * FROM dbo.SearchLookups;
SELECT * FROM dbo.ApprovedProcedures;
GO

-- 6. Test Search Procedures

EXEC dbo.sp_SearchCustomers;
EXEC dbo.sp_SearchSales;
EXEC dbo.sp_SearchInventory;
GO

-- 7. Test Lookup Procedures

EXEC dbo.sp_GetCustomers;
EXEC dbo.sp_GetCategories;
EXEC dbo.sp_GetCities;
GO

-- 8. Verify Role Permissions

SELECT s.SearchName,
       r.RoleName,
       p.CanExecute,
       p.CanExport
FROM dbo.SearchPermissions p
INNER JOIN dbo.SearchDefinitions s
    ON p.SearchId = s.SearchId
INNER JOIN dbo.Roles r
    ON p.RoleId = r.RoleId
ORDER BY r.RoleId, s.SearchId;
GO

-- 9. Verify Database Permissions

SELECT OBJECT_NAME(major_id) AS ObjectName,
       permission_name,
       state_desc
FROM sys.database_permissions
WHERE grantee_principal_id =
    DATABASE_PRINCIPAL_ID('DynamicSearchApiRole')
ORDER BY permission_name, ObjectName;
GO

-- 10. Verify Restricted API Access

EXECUTE AS USER = 'DynamicSearchApi';

SELECT
    HAS_PERMS_BY_NAME('dbo.sp_SearchCustomers',
    'OBJECT', 'EXECUTE') AS CanExecuteSearch,

    HAS_PERMS_BY_NAME('dbo.Customers',
    'OBJECT', 'SELECT') AS CanReadCustomers,

    HAS_PERMS_BY_NAME('dbo.Customers',
    'OBJECT', 'INSERT') AS CanInsert,

    HAS_PERMS_BY_NAME('dbo.Customers',
    'OBJECT', 'UPDATE') AS CanUpdate,

    HAS_PERMS_BY_NAME('dbo.Customers',
    'OBJECT', 'DELETE') AS CanDelete;

REVERT;
GO
