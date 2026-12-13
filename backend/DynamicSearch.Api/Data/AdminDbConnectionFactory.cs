using Microsoft.Data.SqlClient;

namespace DynamicSearch.Api.Data;

public class AdminDbConnectionFactory
{
    private readonly string _connectionString;

    public AdminDbConnectionFactory(
        IConfiguration configuration)
    {
        _connectionString =
            configuration.GetConnectionString("AdminConnection")
            ?? throw new InvalidOperationException(
                "Admin connection string not found."
            );
    }

    public SqlConnection CreateConnection()
    {
        return new SqlConnection(_connectionString);
    }
}
