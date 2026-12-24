namespace TheApp.Api.Models;

public sealed class UserActivity
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    public DateOnly ActivityDate { get; set; }
    public int EventCount { get; set; }

    public User User { get; set; } = null!;
}
