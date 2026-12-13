USE DynamicSearchDB;
GO

-- 1. Customers
INSERT INTO Customers
(CustomerName, Email, Phone, City, IsActive)
VALUES
('Ahmad Ali', 'ahmad@example.com', '03123456', 'Beirut', 1),
('Sara Hassan', 'sara@example.com', '71123456', 'Tripoli', 1),
('Omar Khalil', 'omar@example.com', '76123456', 'Saida', 0),
('Maya Ibrahim', 'maya@example.com', '70123456', 'Beirut', 1),
('Karim Mansour', 'karim@example.com', '81123456', 'Jounieh', 1);
GO

-- 2. Categories
INSERT INTO Categories (CategoryName)
VALUES
('Electronics'),
('Clothing'),
('Food'),
('Furniture'),
('Accessories');
GO

-- 3. Products
INSERT INTO Products
(ProductName, CategoryId, Price, Quantity)
VALUES
('Laptop', 1, 850.00, 15),
('Smartphone', 1, 450.00, 30),
('T-Shirt', 2, 20.00, 100),
('Jeans', 2, 35.00, 50),
('Coffee', 3, 8.00, 80),
('Chocolate', 3, 5.00, 0),
('Office Chair', 4, 120.00, 10),
('Desk', 4, 200.00, 5),
('Watch', 5, 75.00, 25),
('Sunglasses', 5, 30.00, 40);
GO

-- 4. Sales
INSERT INTO Sales (CustomerId, SaleDate)
VALUES
(1, '2026-12-01'),
(2, '2026-12-02'),
(1, '2026-12-03'),
(3, '2026-12-04'),
(4, '2026-12-05'),
(5, '2026-12-06'),
(2, '2026-12-07'),
(4, '2026-12-07');
GO

-- 5. SaleDetails
INSERT INTO SaleDetails
(SaleId, ProductId, Quantity, UnitPrice)
VALUES
(1, 1, 1, 850.00),
(1, 9, 2, 75.00),
(2, 3, 3, 20.00),
(2, 4, 2, 35.00),
(3, 2, 1, 450.00),
(4, 5, 4, 8.00),
(5, 7, 2, 120.00),
(5, 8, 1, 200.00),
(6, 10, 2, 30.00),
(7, 9, 1, 75.00),
(8, 3, 2, 20.00),
(8, 5, 3, 8.00);
GO

-- 6. Employees
INSERT INTO Employees
(FullName, Email, Department, JobTitle, Salary, HireDate, IsActive)
VALUES
('Ali Hassan', 'ali@example.com', 'IT', 'Developer', 1500.00, '2024-01-15', 1),
('Maya Khalil', 'maya@example.com', 'HR', 'HR Manager', 1800.00, '2023-06-10', 1),
('Omar Ahmad', 'omar@example.com', 'Finance', 'Accountant', 1200.00, '2024-03-20', 1),
('Sara Mansour', 'sara@example.com', 'IT', 'Software Engineer', 2000.00, '2022-09-01', 1),
('Karim Ibrahim', 'karim@example.com', 'Sales', 'Sales Manager', 1700.00, '2023-11-05', 0);
GO

-- 7. Roles
INSERT INTO Roles (RoleName, Description)
VALUES
('Admin', 'Full system access and configuration management'),
('Manager', 'Execute searches and export reports'),
('Viewer', 'Execute authorized searches only');
GO

-- 8. SearchCategories
INSERT INTO SearchCategories
(CategoryName, Description, IsActive, DisplayOrder)
VALUES
('Customers', 'Customer search and information', 1, 1),
('Sales', 'Sales reports and transactions', 1, 2),
('Inventory', 'Product and stock management reports', 1, 3),
('Human Resources', 'Employee search and reports', 1, 4);
GO
