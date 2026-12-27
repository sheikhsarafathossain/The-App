using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using TheApp.Api.Configuration;
using TheApp.Api.Data;
using TheApp.Api.Dtos;
using TheApp.Api.Middleware;
using TheApp.Api.Models;
using TheApp.Api.Services;

namespace TheApp.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(
    AppDbContext dbContext,
    IPasswordHasher<User> passwordHasher,
    JwtTokenService jwtTokenService,
    VerificationTokenService verificationTokenService,
    VerificationEmailBuilder emailBuilder,
    IEmailQueue emailQueue,
    UserActivityService activityService,
    AppOptions options,
    ILogger<AuthController> logger) : ControllerBase
{
    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request, CancellationToken cancellationToken)
    {
        var now = DateTimeOffset.UtcNow;
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var trimmedName = request.Name.Trim();

        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            return BadRequest(new ApiErrorResponse("VALIDATION_ERROR", "Name cannot be blank."));
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            Name = trimmedName,
            Email = normalizedEmail,
            Title = NullIfBlank(request.Title),
            Company = NullIfBlank(request.Company),
            Status = UserStatus.Unverified,
            CreatedAt = now,
            LastLoginAt = now,
            LastActivityAt = now
        };
        user.PasswordHash = passwordHasher.HashPassword(user, request.Password);

        var rawToken = verificationTokenService.GenerateRawToken();
        var verificationToken = new EmailVerificationToken
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TokenHash = verificationTokenService.HashToken(rawToken),
            CreatedAt = now,
            ExpiresAt = now.AddHours(48)
        };

        dbContext.Users.Add(user);
        dbContext.EmailVerificationTokens.Add(verificationToken);

        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            return Conflict(new ApiErrorResponse(
                "EMAIL_EXISTS",
                "An account with this e-mail address already exists."));
        }

        try
        {
            await activityService.RecordAsync(user.Id, now, cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to record initial activity for user {UserId}.", user.Id);
        }

        var verificationUrl = BuildVerificationUrl(rawToken);
        var outgoingEmail = emailBuilder.Build(user.Email, user.Name, verificationUrl);
        await emailQueue.EnqueueAsync(outgoingEmail, cancellationToken);

        var issued = jwtTokenService.IssueToken(user, rememberMe: false);
        var message = options.Smtp.IsConfigured
            ? "Account created successfully. A verification link has been sent to your e-mail address."
            : "Account created successfully. E-mail delivery is not configured on this server; configure SMTP environment variables to send verification links.";

        return StatusCode(
            StatusCodes.Status201Created,
            new AuthResponse(issued.Token, issued.ExpiresAt, AuthenticatedUserDto.FromUser(user), message));
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken cancellationToken)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await dbContext.Users
            .FirstOrDefaultAsync(u => u.Email == normalizedEmail, cancellationToken);

        if (user is null)
        {
            return Unauthorized(new ApiErrorResponse("INVALID_CREDENTIALS", "Invalid e-mail or password."));
        }

        var verificationResult = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (verificationResult == PasswordVerificationResult.Failed)
        {
            return Unauthorized(new ApiErrorResponse("INVALID_CREDENTIALS", "Invalid e-mail or password."));
        }

        if (user.Status == UserStatus.Blocked)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                new ApiErrorResponse("ACCOUNT_BLOCKED", "Your account is blocked and cannot sign in."));
        }

        if (verificationResult == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = passwordHasher.HashPassword(user, request.Password);
        }

        var now = DateTimeOffset.UtcNow;
        user.LastLoginAt = now;
        user.LastActivityAt = now;
        await dbContext.SaveChangesAsync(cancellationToken);

        try
        {
            await activityService.RecordAsync(user.Id, now, cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to record login activity for user {UserId}.", user.Id);
        }

        var issued = jwtTokenService.IssueToken(user, request.RememberMe);
        return Ok(new AuthResponse(
            issued.Token,
            issued.ExpiresAt,
            AuthenticatedUserDto.FromUser(user),
            "Signed in successfully."));
    }

    [HttpPost("verify")]
    [AllowAnonymous]
    public async Task<IActionResult> VerifyEmail([FromBody] VerifyEmailRequest request, CancellationToken cancellationToken)
    {
        var tokenHash = verificationTokenService.HashToken(request.Token.Trim());
        var tokenRecord = await dbContext.EmailVerificationTokens
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.TokenHash == tokenHash, cancellationToken);

        if (tokenRecord is null)
        {
            return BadRequest(new ApiErrorResponse("INVALID_TOKEN", "This verification link is invalid."));
        }

        if (tokenRecord.UsedAt is not null)
        {
            return Ok(new MessageResponse("This verification link has already been used."));
        }

        var now = DateTimeOffset.UtcNow;
        if (tokenRecord.ExpiresAt < now)
        {
            return BadRequest(new ApiErrorResponse("TOKEN_EXPIRED", "This verification link has expired."));
        }

        tokenRecord.UsedAt = now;
        tokenRecord.User.EmailVerifiedAt ??= now;

        // Blocked accounts must remain blocked even after confirming their e-mail.
        string message;
        if (tokenRecord.User.Status == UserStatus.Unverified)
        {
            tokenRecord.User.Status = UserStatus.Active;
            message = "Your e-mail address has been verified. Your account is now active.";
        }
        else if (tokenRecord.User.Status == UserStatus.Blocked)
        {
            message = "Your e-mail address was confirmed, but your account remains blocked.";
        }
        else
        {
            message = "Your e-mail address is already verified.";
        }

        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(new MessageResponse(message));
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me(CancellationToken cancellationToken)
    {
        var activeUser = (ActiveUserContext)HttpContext.Items[ActiveUserMiddleware.HttpContextItemKey]!;
        var user = await dbContext.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == activeUser.Id, cancellationToken);

        if (user is null)
        {
            return Unauthorized(new ApiErrorResponse("ACCOUNT_DELETED", "Your account no longer exists."));
        }

        return Ok(AuthenticatedUserDto.FromUser(user));
    }

    private string BuildVerificationUrl(string rawToken)
    {
        var baseUrl = options.FrontendUrl ?? $"{Request.Scheme}://{Request.Host}";
        return $"{baseUrl}/verify-email?token={Uri.EscapeDataString(rawToken)}";
    }

    private static bool IsUniqueViolation(DbUpdateException exception) =>
        exception.InnerException is PostgresException postgresException &&
        postgresException.SqlState == PostgresErrorCodes.UniqueViolation;

    private static string? NullIfBlank(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
