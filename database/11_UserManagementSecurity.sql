USE DynamicSearchDB;
GO

GRANT INSERT ON dbo.Users
TO DynamicSearchAdminRole;

GRANT UPDATE ON dbo.Users
(FullName, Username, Email, PasswordHash, IsActive)
TO DynamicSearchAdminRole;

GRANT SELECT, INSERT, DELETE ON dbo.UserRoles
TO DynamicSearchAdminRole;
GO
