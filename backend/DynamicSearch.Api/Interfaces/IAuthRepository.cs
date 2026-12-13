using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Interfaces;

public interface IAuthRepository
{
    Task<User?> GetUserByUsernameAsync(string username);

    Task<User?> GetUserByIdAsync(int userId);

    Task<List<string>> GetUserRolesAsync(int userId);
}