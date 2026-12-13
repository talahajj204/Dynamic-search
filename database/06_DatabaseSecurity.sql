-- 1. Create SQL Server Login

USE master;
GO

CREATE LOGIN DynamicSearchApi
WITH PASSWORD = '$(ApiPassword)',
CHECK_POLICY = ON;
GO

-- 2. Create Database User

USE DynamicSearchDB;
GO

CREATE USER DynamicSearchApi
FOR LOGIN DynamicSearchApi;
GO

-- 3. Create Database Role

CREATE ROLE DynamicSearchApiRole;
GO

ALTER ROLE DynamicSearchApiRole
ADD MEMBER DynamicSearchApi;
GO

-- 4. Search Procedure Permissions

GRANT EXECUTE ON dbo.sp_SearchCustomers
TO DynamicSearchApiRole;

GRANT EXECUTE ON dbo.sp_SearchSales
TO DynamicSearchApiRole;

GRANT EXECUTE ON dbo.sp_SearchInventory
TO DynamicSearchApiRole;
GO

-- 5. Lookup Procedure Permissions

GRANT EXECUTE ON dbo.sp_GetCustomers
TO DynamicSearchApiRole;

GRANT EXECUTE ON dbo.sp_GetCategories
TO DynamicSearchApiRole;

GRANT EXECUTE ON dbo.sp_GetCities
TO DynamicSearchApiRole;
GO

-- 6. Configuration Permissions

GRANT SELECT ON dbo.SearchDefinitions
TO DynamicSearchApiRole;

GRANT SELECT ON dbo.SearchCategories
TO DynamicSearchApiRole;

GRANT SELECT ON dbo.SearchParameters
TO DynamicSearchApiRole;

GRANT SELECT ON dbo.SearchResultColumns
TO DynamicSearchApiRole;

GRANT SELECT ON dbo.SearchLookups
TO DynamicSearchApiRole;
GO

-- 7. Approved Procedures Permissions

GRANT SELECT ON dbo.ApprovedProcedures
TO DynamicSearchApiRole;
GO

-- 8. Authentication Permissions

GRANT SELECT ON dbo.Users
TO DynamicSearchApiRole;

GRANT SELECT ON dbo.Roles
TO DynamicSearchApiRole;

GRANT SELECT ON dbo.UserRoles
TO DynamicSearchApiRole;
GO

-- 9. Authorization Permissions

GRANT SELECT ON dbo.SearchPermissions
TO DynamicSearchApiRole;

GRANT SELECT ON dbo.SearchUserPermissions
TO DynamicSearchApiRole;
GO

-- 10. Execution Logging Permissions

GRANT INSERT ON dbo.ExecutionLogs
TO DynamicSearchApiRole;
GO
