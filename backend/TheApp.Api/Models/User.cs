namespace TheApp.Api.Models;

public sealed class User
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string? Title { get; set; }
    public string? Company { get; set; }
    public UserStatus Status { get; set; } = UserStatus.Unverified;
    public DateTimeOffset? EmailVerifiedAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? LastLoginAt { get; set; }
    public DateTimeOffset? LastActivityAt { get; set; }

    public ICollection<UserActivity> Activities { get; set; } = [];
    public ICollection<EmailVerificationToken> VerificationTokens { get; set; } = [];
}
