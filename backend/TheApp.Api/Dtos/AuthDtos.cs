using System.ComponentModel.DataAnnotations;
using TheApp.Api.Models;

namespace TheApp.Api.Dtos;

public sealed class RegisterRequest
{
    [Required(ErrorMessage = "Name is required.")]
    [StringLength(120, MinimumLength = 1, ErrorMessage = "Name must be between 1 and 120 characters.")]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "E-mail is required.")]
    [EmailAddress(ErrorMessage = "Enter a valid e-mail address.")]
    [StringLength(254, ErrorMessage = "E-mail must not exceed 254 characters.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Password is required.")]
    [MinLength(1, ErrorMessage = "Password cannot be empty.")]
    public string Password { get; set; } = string.Empty;

    [StringLength(120, ErrorMessage = "Position must not exceed 120 characters.")]
    public string? Title { get; set; }

    [StringLength(120, ErrorMessage = "Company must not exceed 120 characters.")]
    public string? Company { get; set; }
}

public sealed class LoginRequest
{
    [Required(ErrorMessage = "E-mail is required.")]
    [EmailAddress(ErrorMessage = "Enter a valid e-mail address.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Password is required.")]
    [MinLength(1, ErrorMessage = "Password cannot be empty.")]
    public string Password { get; set; } = string.Empty;

    public bool RememberMe { get; set; }
}

public sealed class VerifyEmailRequest
{
    [Required(ErrorMessage = "Verification token is required.")]
    public string Token { get; set; } = string.Empty;
}

public sealed record AuthenticatedUserDto(
    Guid Id,
    string Name,
    string Email,
    string? Title,
    string? Company,
    string Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? LastLoginAt
)
{
    public static AuthenticatedUserDto FromUser(User user) => new(
        user.Id,
        user.Name,
        user.Email,
        user.Title,
        user.Company,
        user.Status.ToString().ToLowerInvariant(),
        user.CreatedAt,
        user.LastLoginAt
    );
}

public sealed record AuthResponse(
    string Token,
    DateTimeOffset ExpiresAt,
    AuthenticatedUserDto User,
    string Message
);

public sealed record MessageResponse(string Message);
