USE master;
GO

IF SUSER_ID('DynamicSearchAdmin') IS NULL
BEGIN
    CREATE LOGIN DynamicSearchAdmin
    WITH PASSWORD = '$(AdminPassword)',
    CHECK_POLICY = ON;
END;
GO

USE DynamicSearchDB;
GO

IF DATABASE_PRINCIPAL_ID('DynamicSearchAdmin') IS NULL
    CREATE USER DynamicSearchAdmin
    FOR LOGIN DynamicSearchAdmin;
GO

IF DATABASE_PRINCIPAL_ID('DynamicSearchAdminRole') IS NULL
    CREATE ROLE DynamicSearchAdminRole;
GO

IF IS_ROLEMEMBER(
    'DynamicSearchAdminRole',
    'DynamicSearchAdmin') <> 1
BEGIN
    ALTER ROLE DynamicSearchAdminRole
    ADD MEMBER DynamicSearchAdmin;
END;
GO

GRANT SELECT, INSERT, UPDATE
ON dbo.SearchDefinitions TO DynamicSearchAdminRole;

GRANT SELECT, INSERT, UPDATE, DELETE
ON dbo.SearchParameters TO DynamicSearchAdminRole;

GRANT SELECT, INSERT, UPDATE, DELETE
ON dbo.SearchResultColumns TO DynamicSearchAdminRole;

GRANT SELECT, INSERT, UPDATE
ON dbo.SearchPermissions TO DynamicSearchAdminRole;

GRANT SELECT, INSERT, UPDATE
ON dbo.SearchUserPermissions TO DynamicSearchAdminRole;

GRANT SELECT ON dbo.SearchCategories
TO DynamicSearchAdminRole;

GRANT SELECT ON dbo.SearchLookups
TO DynamicSearchAdminRole;

GRANT SELECT ON dbo.ApprovedProcedures
TO DynamicSearchAdminRole;

GRANT SELECT ON dbo.ExecutionLogs
TO DynamicSearchAdminRole;

GRANT SELECT ON dbo.Roles
TO DynamicSearchAdminRole;

GRANT SELECT ON dbo.Users
(UserId, FullName, Username, Email, IsActive)
TO DynamicSearchAdminRole;
GO

GRANT VIEW DEFINITION
ON OBJECT::dbo.sp_SearchCustomers
TO DynamicSearchAdminRole;

GRANT VIEW DEFINITION
ON OBJECT::dbo.sp_SearchSales
TO DynamicSearchAdminRole;

GRANT VIEW DEFINITION
ON OBJECT::dbo.sp_SearchInventory
TO DynamicSearchAdminRole;
GO
