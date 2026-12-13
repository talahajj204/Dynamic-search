using DynamicSearch.Api.DTOs;

namespace DynamicSearch.Api.Interfaces;

public interface IAuthService
{
    Task<LoginResponseDto> LoginAsync(
        LoginRequestDto request
    );
}