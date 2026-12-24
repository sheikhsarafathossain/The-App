using Microsoft.EntityFrameworkCore;
using TheApp.Api.Data;

namespace TheApp.Api.Services;

public sealed class UserActivityService(AppDbContext dbContext)
{
    public const int SparklineDays = 7;

    public async Task RecordAsync(Guid userId, DateTimeOffset timestampUtc, CancellationToken cancellationToken)
    {
        var activityDate = DateOnly.FromDateTime(timestampUtc.UtcDateTime);

        await dbContext.Database.ExecuteSqlInterpolatedAsync($"""
            INSERT INTO user_activities (user_id, activity_date, event_count)
            VALUES ({userId}, {activityDate}, 1)
            ON CONFLICT (user_id, activity_date)
            DO UPDATE SET event_count = user_activities.event_count + 1
            """, cancellationToken);
    }

    public async Task<Dictionary<Guid, Dictionary<DateOnly, int>>> GetRecentCountsAsync(
        IReadOnlyCollection<Guid> userIds,
        CancellationToken cancellationToken)
    {
        if (userIds.Count == 0)
        {
            return [];
        }

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var startDate = today.AddDays(-(SparklineDays - 1));

        var rows = await dbContext.UserActivities
            .AsNoTracking()
            .Where(a => userIds.Contains(a.UserId) && a.ActivityDate >= startDate && a.ActivityDate <= today)
            .Select(a => new { a.UserId, a.ActivityDate, a.EventCount })
            .ToListAsync(cancellationToken);

        var result = new Dictionary<Guid, Dictionary<DateOnly, int>>();
        foreach (var row in rows)
        {
            if (!result.TryGetValue(row.UserId, out var byDate))
            {
                byDate = [];
                result[row.UserId] = byDate;
            }
            byDate[row.ActivityDate] = row.EventCount;
        }

        return result;
    }
}
