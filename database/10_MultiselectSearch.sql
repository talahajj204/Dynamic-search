USE DynamicSearchDB;
GO

CREATE OR ALTER PROCEDURE dbo.sp_SearchInventoryMulti
    @CategoryIds NVARCHAR(MAX) = NULL,
    @MinQuantity INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @CategoryIds IS NOT NULL
    BEGIN
        IF ISJSON(@CategoryIds, ARRAY) <> 1
            THROW 50001, 'Invalid category selection.', 1;

        IF EXISTS (
            SELECT 1
            FROM OPENJSON(@CategoryIds)
            WHERE TRY_CONVERT(INT, value) IS NULL
        )
            THROW 50002, 'Invalid category ID.', 1;
    END;

    SELECT
        p.ProductId,
        p.ProductName,
        c.CategoryName,
        p.Price,
        p.Quantity
    FROM dbo.Products p
    INNER JOIN dbo.Categories c
        ON p.CategoryId = c.CategoryId
    WHERE
        (
            @CategoryIds IS NULL
            OR p.CategoryId IN (
                SELECT TRY_CONVERT(INT, value)
                FROM OPENJSON(@CategoryIds)
            )
        )
        AND (
            @MinQuantity IS NULL
            OR p.Quantity >= @MinQuantity
        )
    ORDER BY p.ProductId;
END;
GO

IF NOT EXISTS (
    SELECT 1
    FROM dbo.ApprovedProcedures
    WHERE ProcedureName = 'dbo.sp_SearchInventoryMulti'
)
BEGIN
    INSERT INTO dbo.ApprovedProcedures
        (ProcedureName, ProcedureType, IsActive)
    VALUES
        ('dbo.sp_SearchInventoryMulti', 'Search', 1);
END;
GO

GRANT EXECUTE
ON OBJECT::dbo.sp_SearchInventoryMulti
TO DynamicSearchApiRole;
GO

GRANT VIEW DEFINITION
ON OBJECT::dbo.sp_SearchInventoryMulti
TO DynamicSearchAdminRole;
GO
