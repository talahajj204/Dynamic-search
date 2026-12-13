USE DynamicSearchDB;
GO

CREATE OR ALTER PROCEDURE dbo.sp_SearchEmployees
    @Name NVARCHAR(100) = NULL,
    @Department NVARCHAR(100) = NULL,
    @MinSalary DECIMAL(10,2) = NULL,
    @IsActive BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        EmployeeId,
        FullName,
        Department,
        JobTitle,
        Salary,
        HireDate,
        IsActive
    FROM dbo.Employees
    WHERE
        (@Name IS NULL OR FullName LIKE '%' + @Name + '%')
        AND (@Department IS NULL OR Department = @Department)
        AND (@MinSalary IS NULL OR Salary >= @MinSalary)
        AND (@IsActive IS NULL OR IsActive = @IsActive)
    ORDER BY EmployeeId;
END;
GO

IF NOT EXISTS (
    SELECT 1
    FROM dbo.ApprovedProcedures
    WHERE ProcedureName = 'dbo.sp_SearchEmployees'
)
BEGIN
    INSERT INTO dbo.ApprovedProcedures
        (ProcedureName, ProcedureType, IsActive)
    VALUES
        ('dbo.sp_SearchEmployees', 'Search', 1);
END;
GO

GRANT EXECUTE
ON OBJECT::dbo.sp_SearchEmployees
TO DynamicSearchApiRole;
GO

GRANT VIEW DEFINITION
ON OBJECT::dbo.sp_SearchEmployees
TO DynamicSearchAdminRole;
GO

GRANT VIEW DEFINITION
ON OBJECT::dbo.sp_SearchCustomers
TO DynamicSearchAdminRole;
GO

GRANT VIEW DEFINITION
ON OBJECT::dbo.sp_SearchSales
TO DynamicSearchAdminRole;
GO

GRANT VIEW DEFINITION
ON OBJECT::dbo.sp_SearchInventory
TO DynamicSearchAdminRole;
GO
