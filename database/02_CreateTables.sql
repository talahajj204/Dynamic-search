USE DynamicSearchDB;
GO

-- 1. Customers
CREATE TABLE Customers (
    CustomerId INT IDENTITY(1,1) PRIMARY KEY,
    CustomerName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(150),
    Phone NVARCHAR(20),
    City NVARCHAR(100),
    IsActive BIT NOT NULL DEFAULT 1
);
GO

-- 2. Categories
CREATE TABLE Categories (
    CategoryId INT IDENTITY(1,1) PRIMARY KEY,
    CategoryName NVARCHAR(100) NOT NULL UNIQUE
);
GO

-- 3. Products
CREATE TABLE Products (
    ProductId INT IDENTITY(1,1) PRIMARY KEY,
    ProductName NVARCHAR(100) NOT NULL,
    CategoryId INT NOT NULL,
    Price DECIMAL(10,2) NOT NULL CHECK (Price >= 0),
    Quantity INT NOT NULL DEFAULT 0 CHECK (Quantity >= 0),
    FOREIGN KEY (CategoryId) REFERENCES Categories(CategoryId)
);
GO

-- 4. Sales
CREATE TABLE Sales (
    SaleId INT IDENTITY(1,1) PRIMARY KEY,
    CustomerId INT NOT NULL,
    SaleDate DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    FOREIGN KEY (CustomerId) REFERENCES Customers(CustomerId)
);
GO

-- 5. SaleDetails
CREATE TABLE SaleDetails (
    SaleDetailId INT IDENTITY(1,1) PRIMARY KEY,
    SaleId INT NOT NULL,
    ProductId INT NOT NULL,
    Quantity INT NOT NULL CHECK (Quantity > 0),
    UnitPrice DECIMAL(10,2) NOT NULL CHECK (UnitPrice >= 0),
    FOREIGN KEY (SaleId) REFERENCES Sales(SaleId),
    FOREIGN KEY (ProductId) REFERENCES Products(ProductId)
);
GO

-- 6. Employees
CREATE TABLE Employees (
    EmployeeId INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(150),
    Department NVARCHAR(100) NOT NULL,
    JobTitle NVARCHAR(100),
    Salary DECIMAL(10,2) NOT NULL CHECK (Salary >= 0),
    HireDate DATE NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1
);
GO

-- 7. SearchCategories
CREATE TABLE SearchCategories (
    CategoryId INT IDENTITY(1,1) PRIMARY KEY,
    CategoryName NVARCHAR(100) NOT NULL UNIQUE,
    Description NVARCHAR(500),
    IsActive BIT NOT NULL DEFAULT 1,
    DisplayOrder INT NOT NULL DEFAULT 0
);
GO

-- 8. SearchDefinitions
CREATE TABLE SearchDefinitions (
    SearchId INT IDENTITY(1,1) PRIMARY KEY,
    SearchName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(500),
    ProcedureName NVARCHAR(256) NOT NULL,
    CategoryId INT NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    DisplayOrder INT NOT NULL DEFAULT 0,
    FOREIGN KEY (CategoryId) REFERENCES SearchCategories(CategoryId)
);
GO

-- 9. SearchLookups
CREATE TABLE SearchLookups (
    LookupId INT IDENTITY(1,1) PRIMARY KEY,
    LookupName NVARCHAR(100) NOT NULL UNIQUE,
    ProcedureName NVARCHAR(256) NOT NULL,
    ValueField NVARCHAR(128) NOT NULL,
    DisplayField NVARCHAR(128) NOT NULL
);
GO

-- 10. SearchParameters
CREATE TABLE SearchParameters (
    ParameterId INT IDENTITY(1,1) PRIMARY KEY,
    SearchId INT NOT NULL,
    ParameterName NVARCHAR(128) NOT NULL,
    DisplayLabel NVARCHAR(100) NOT NULL,
    DataType NVARCHAR(50) NOT NULL,
    InputType NVARCHAR(50) NOT NULL,
    IsRequired BIT NOT NULL DEFAULT 0,
    DefaultValue NVARCHAR(500),
    Placeholder NVARCHAR(200),
    ValidationRules NVARCHAR(MAX),
    DisplayOrder INT NOT NULL DEFAULT 0,
    LookupId INT NULL,
    SqlSize INT NULL,
    SqlPrecision TINYINT NULL,
    SqlScale TINYINT NULL,
    FOREIGN KEY (SearchId) REFERENCES SearchDefinitions(SearchId),
    FOREIGN KEY (LookupId) REFERENCES SearchLookups(LookupId),
    UNIQUE (SearchId, ParameterName)
);
GO

-- 11. SearchResultColumns
CREATE TABLE SearchResultColumns (
    ColumnId INT IDENTITY(1,1) PRIMARY KEY,
    SearchId INT NOT NULL,
    ColumnName NVARCHAR(128) NOT NULL,
    DisplayLabel NVARCHAR(100) NOT NULL,
    Format NVARCHAR(50),
    IsVisible BIT NOT NULL DEFAULT 1,
    DisplayOrder INT NOT NULL DEFAULT 0,
    FOREIGN KEY (SearchId) REFERENCES SearchDefinitions(SearchId),
    UNIQUE (SearchId, ColumnName)
);
GO

-- 12. Users
CREATE TABLE Users (
    UserId INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(100) NOT NULL,
    Username NVARCHAR(100) NOT NULL UNIQUE,
    Email NVARCHAR(150) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(500) NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

-- 13. Roles
CREATE TABLE Roles (
    RoleId INT IDENTITY(1,1) PRIMARY KEY,
    RoleName NVARCHAR(100) NOT NULL UNIQUE,
    Description NVARCHAR(500)
);
GO

-- 14. UserRoles
CREATE TABLE UserRoles (
    UserId INT NOT NULL,
    RoleId INT NOT NULL,
    PRIMARY KEY (UserId, RoleId),
    FOREIGN KEY (UserId) REFERENCES Users(UserId),
    FOREIGN KEY (RoleId) REFERENCES Roles(RoleId)
);
GO

-- 15. SearchPermissions
CREATE TABLE SearchPermissions (
    PermissionId INT IDENTITY(1,1) PRIMARY KEY,
    SearchId INT NOT NULL,
    RoleId INT NOT NULL,
    CanExecute BIT NOT NULL DEFAULT 0,
    CanExport BIT NOT NULL DEFAULT 0,
    FOREIGN KEY (SearchId) REFERENCES SearchDefinitions(SearchId),
    FOREIGN KEY (RoleId) REFERENCES Roles(RoleId),
    UNIQUE (SearchId, RoleId)
);
GO

-- 16. ExecutionLogs
CREATE TABLE ExecutionLogs (
    LogId INT IDENTITY(1,1) PRIMARY KEY,
    SearchId INT NOT NULL,
    UserId INT NOT NULL,
    ExecutedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    DurationMs BIGINT NOT NULL CHECK (DurationMs >= 0),
    Status NVARCHAR(30) NOT NULL,
    ResultCount INT NULL CHECK (ResultCount >= 0),
    ErrorMessage NVARCHAR(500) NULL,
    FOREIGN KEY (SearchId) REFERENCES SearchDefinitions(SearchId),
    FOREIGN KEY (UserId) REFERENCES Users(UserId)
);
GO

-- 17. SearchUserPermissions
CREATE TABLE SearchUserPermissions (
    PermissionId INT IDENTITY(1,1) PRIMARY KEY,
    SearchId INT NOT NULL,
    UserId INT NOT NULL,
    CanExecute BIT NOT NULL DEFAULT 0,
    CanExport BIT NOT NULL DEFAULT 0,
    FOREIGN KEY (SearchId) REFERENCES SearchDefinitions(SearchId),
    FOREIGN KEY (UserId) REFERENCES Users(UserId),
    UNIQUE (SearchId, UserId)
);
GO

-- 18. ApprovedProcedures
CREATE TABLE dbo.ApprovedProcedures (
    ProcedureId INT IDENTITY(1,1) PRIMARY KEY,
    ProcedureName NVARCHAR(256) NOT NULL UNIQUE,
    ProcedureType NVARCHAR(20) NOT NULL
        CHECK (ProcedureType IN ('Search', 'Lookup')),
    IsActive BIT NOT NULL DEFAULT 1
);
GO
