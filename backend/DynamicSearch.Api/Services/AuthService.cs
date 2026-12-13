using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;

namespace DynamicSearch.Api.Services;

public class AuthService : IAuthService
{
    private readonly IAuthRepository _authRepository;
    private readonly IConfiguration _configuration;
    private readonly IPasswordHasher<User> _passwordHasher;

    public AuthService(
        IAuthRepository authRepository,
        IConfiguration configuration,
        IPasswordHasher<User> passwordHasher)
    {
        _authRepository = authRepository;
        _configuration = configuration;
        _passwordHasher = passwordHasher;
    }

    public async Task<LoginResponseDto> LoginAsync(
        LoginRequestDto request)
    {
        var user = await _authRepository
            .GetUserByUsernameAsync(request.Username);

        if (user == null)
        {
            throw new UnauthorizedAccessException(
                "Invalid username or password."
            );
        }

        var verification = _passwordHasher
            .VerifyHashedPassword(
                user,
                user.PasswordHash,
                request.Password
            );

        if (verification == PasswordVerificationResult.Failed)
        {
            throw new UnauthorizedAccessException(
                "Invalid username or password."
            );
        }

        var roles = await _authRepository
            .GetUserRolesAsync(user.UserId);

        var claims = new List<Claim>
        {
            new Claim(
                ClaimTypes.NameIdentifier,
                user.UserId.ToString()
            ),

            new Claim(
                ClaimTypes.Name,
                user.Username
            ),

            new Claim(
                JwtRegisteredClaimNames.Jti,
                Guid.NewGuid().ToString()
            )
        };

        foreach (var role in roles)
        {
            claims.Add(
                new Claim(ClaimTypes.Role, role)
            );
        }

        string secret = _configuration["Jwt:Key"]
            ?? throw new InvalidOperationException(
                "JWT key is missing."
            );

        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(secret)
        );

        var credentials = new SigningCredentials(
            key,
            SecurityAlgorithms.HmacSha256
        );

        int expiryMinutes = _configuration
            .GetValue<int>("Jwt:ExpiryMinutes", 60);

        DateTime expiresAt = DateTime.UtcNow
            .AddMinutes(expiryMinutes);

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: expiresAt,
            signingCredentials: credentials
        );

        return new LoginResponseDto
        {
            Token = new JwtSecurityTokenHandler()
                .WriteToken(token),

            ExpiresAt = expiresAt,

            User = new UserDto
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Username = user.Username,
                Email = user.Email,
                Roles = roles
            }
        };
    }
}