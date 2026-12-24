using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using TheApp.Api.Configuration;
using TheApp.Api.Models;

namespace TheApp.Api.Services;

public sealed record IssuedToken(string Token, DateTimeOffset ExpiresAt);

public sealed class JwtTokenService(AppOptions options)
{
    private readonly SymmetricSecurityKey _signingKey = new(Encoding.UTF8.GetBytes(options.JwtSecret));

    public IssuedToken IssueToken(User user, bool rememberMe)
    {
        var now = DateTimeOffset.UtcNow;
        var expiresAt = rememberMe
            ? now.AddDays(options.JwtRememberMeDays)
            : now.AddHours(options.JwtExpiryHours);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString("N"))
        };

        var credentials = new SigningCredentials(_signingKey, SecurityAlgorithms.HmacSha256);
        var jwt = new JwtSecurityToken(
            issuer: options.JwtIssuer,
            audience: options.JwtAudience,
            claims: claims,
            notBefore: now.UtcDateTime,
            expires: expiresAt.UtcDateTime,
            signingCredentials: credentials
        );

        var tokenString = new JwtSecurityTokenHandler().WriteToken(jwt);
        return new IssuedToken(tokenString, expiresAt);
    }
}
