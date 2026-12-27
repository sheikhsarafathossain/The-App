using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TheApp.Api.Data;
using TheApp.Api.Dtos;
using TheApp.Api.Middleware;
using TheApp.Api.Models;
using TheApp.Api.Services;

namespace TheApp.Api.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public sealed class UsersController(
    AppDbContext dbContext,
    UserActivityService activityService,
    ILogger<UsersController> logger) : ControllerBase
{
    private static readonly HashSet<string> AllowedSortFields = new(StringComparer.OrdinalIgnoreCase)
    {
        "name",
        "email",
        "status",
        "lastLoginAt",
        "createdAt"
    };

    [HttpGet]
    public async Task<IActionResult> ListUsers(
        [FromQuery] string? search,
        [FromQuery] string? sortBy,
        [FromQuery] string? sortDirection,
        CancellationToken cancellationToken)
    {
        var activeUser = GetActiveUser();
        await TouchActivityIfStaleAsync(activeUser.Id, cancellationToken);

        var normalizedSortBy = AllowedSortFields.Contains(sortBy ?? string.Empty)
            ? sortBy!.ToLowerInvariant()
            : "lastloginat";
        var isAscending = string.Equals(sortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        IQueryable<User> query = dbContext.Users.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = $"%{EscapeLikePattern(search.Trim())}%";
            query = query.Where(u =>
                EF.Functions.ILike(u.Name, term, "\\") ||
                EF.Functions.ILike(u.Email, term, "\\") ||
                (u.Title != null && EF.Functions.ILike(u.Title, term, "\\")) ||
                (u.Company != null && EF.Functions.ILike(u.Company, term, "\\")));
        }

        query = ApplySort(query, normalizedSortBy, isAscending);

        var users = await query
            .Select(u => new
            {
                u.Id,
                u.Name,
                u.Email,
                u.Title,
                u.Company,
                u.Status,
                u.CreatedAt,
                u.LastLoginAt,
                u.LastActivityAt
            })
            .ToListAsync(cancellationToken);

        var totalCount = await dbContext.Users.CountAsync(cancellationToken);
        var unverifiedCount = await dbContext.Users.CountAsync(u => u.Status == UserStatus.Unverified, cancellationToken);

        var userIds = users.Select(u => u.Id).ToList();
        var activityByUser = await activityService.GetRecentCountsAsync(userIds, cancellationToken);

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var startDate = today.AddDays(-(UserActivityService.SparklineDays - 1));

        var items = users.Select(u =>
        {
            activityByUser.TryGetValue(u.Id, out var countsByDate);
            var sparkline = new List<ActivityPointDto>(UserActivityService.SparklineDays);
            for (var i = 0; i < UserActivityService.SparklineDays; i++)
            {
                var date = startDate.AddDays(i);
                var count = countsByDate is not null && countsByDate.TryGetValue(date, out var value) ? value : 0;
                sparkline.Add(new ActivityPointDto(date.ToString("yyyy-MM-dd"), count));
            }

            return new UserListItemDto(
                u.Id,
                u.Name,
                u.Email,
                u.Title,
                u.Company,
                u.Status.ToString().ToLowerInvariant(),
                u.CreatedAt,
                u.LastLoginAt,
                u.LastActivityAt,
                sparkline
            );
        }).ToList();

        return Ok(new UserListResponse(
            items,
            totalCount,
            unverifiedCount,
            CanonicalSortName(normalizedSortBy),
            isAscending ? "asc" : "desc"));
    }

    [HttpPost("block")]
    public async Task<IActionResult> BlockUsers([FromBody] UserIdsRequest request, CancellationToken cancellationToken)
    {
        var activeUser = GetActiveUser();
        var targetIds = request.UserIds.Distinct().ToList();
        var selfAffected = targetIds.Contains(activeUser.Id);

        var affected = await dbContext.Users
            .Where(u => targetIds.Contains(u.Id) && u.Status != UserStatus.Blocked)
            .ExecuteUpdateAsync(setters => setters.SetProperty(u => u.Status, UserStatus.Blocked), cancellationToken);

        var message = affected switch
        {
            0 => "Selected user(s) are already blocked.",
            1 when selfAffected => "Your account has been blocked. You have been signed out.",
            1 => "1 user has been blocked.",
            _ when selfAffected => $"{affected} users have been blocked, including your account. You have been signed out.",
            _ => $"{affected} users have been blocked."
        };

        return Ok(new BulkActionResponse(affected, selfAffected, message));
    }

    [HttpPost("unblock")]
    public async Task<IActionResult> UnblockUsers([FromBody] UserIdsRequest request, CancellationToken cancellationToken)
    {
        var targetIds = request.UserIds.Distinct().ToList();

        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);

        var unblockedActive = await dbContext.Users
            .Where(u => targetIds.Contains(u.Id) && u.Status == UserStatus.Blocked && u.EmailVerifiedAt != null)
            .ExecuteUpdateAsync(setters => setters.SetProperty(u => u.Status, UserStatus.Active), cancellationToken);

        var unblockedUnverified = await dbContext.Users
            .Where(u => targetIds.Contains(u.Id) && u.Status == UserStatus.Blocked && u.EmailVerifiedAt == null)
            .ExecuteUpdateAsync(setters => setters.SetProperty(u => u.Status, UserStatus.Unverified), cancellationToken);

        await transaction.CommitAsync(cancellationToken);

        var affected = unblockedActive + unblockedUnverified;

        var message = affected switch
        {
            0 => "None of the selected users are blocked.",
            1 => "1 user has been unblocked.",
            _ => $"{affected} users have been unblocked."
        };

        return Ok(new BulkActionResponse(affected, false, message));
    }

    [HttpPost("delete")]
    public async Task<IActionResult> DeleteUsers([FromBody] UserIdsRequest request, CancellationToken cancellationToken)
    {
        var activeUser = GetActiveUser();
        var targetIds = request.UserIds.Distinct().ToList();
        var selfAffected = targetIds.Contains(activeUser.Id);

        var affected = await dbContext.Users
            .Where(u => targetIds.Contains(u.Id))
            .ExecuteDeleteAsync(cancellationToken);

        var message = affected switch
        {
            0 => "No matching users were found to delete.",
            1 when selfAffected => "Your account has been deleted.",
            1 => "1 user has been deleted.",
            _ when selfAffected => $"{affected} users have been deleted, including your account.",
            _ => $"{affected} users have been deleted."
        };

        return Ok(new BulkActionResponse(affected, selfAffected, message));
    }

    [HttpPost("delete-unverified")]
    public async Task<IActionResult> DeleteUnverifiedUsers(CancellationToken cancellationToken)
    {
        var activeUser = GetActiveUser();
        var selfAffected = activeUser.Status == UserStatus.Unverified;

        var affected = await dbContext.Users
            .Where(u => u.Status == UserStatus.Unverified)
            .ExecuteDeleteAsync(cancellationToken);

        var message = affected switch
        {
            0 => "There are no unverified users to delete.",
            1 when selfAffected => "1 unverified user has been deleted, including your account.",
            1 => "1 unverified user has been deleted.",
            _ when selfAffected => $"{affected} unverified users have been deleted, including your account.",
            _ => $"{affected} unverified users have been deleted."
        };

        return Ok(new BulkActionResponse(affected, selfAffected, message));
    }

    private ActiveUserContext GetActiveUser() =>
        (ActiveUserContext)HttpContext.Items[ActiveUserMiddleware.HttpContextItemKey]!;

    private async Task TouchActivityIfStaleAsync(Guid userId, CancellationToken cancellationToken)
    {
        try
        {
            var now = DateTimeOffset.UtcNow;
            var threshold = now.AddMinutes(-5);
            var updated = await dbContext.Users
                .Where(u => u.Id == userId && (u.LastActivityAt == null || u.LastActivityAt < threshold))
                .ExecuteUpdateAsync(setters => setters.SetProperty(u => u.LastActivityAt, now), cancellationToken);

            if (updated > 0)
            {
                await activityService.RecordAsync(userId, now, cancellationToken);
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to update activity timestamp for user {UserId}.", userId);
        }
    }

    private static IQueryable<User> ApplySort(IQueryable<User> query, string sortBy, bool isAscending) =>
        (sortBy, isAscending) switch
        {
            ("name", true) => query.OrderBy(u => u.Name.ToLower()).ThenBy(u => u.Id),
            ("name", false) => query.OrderByDescending(u => u.Name.ToLower()).ThenBy(u => u.Id),
            ("email", true) => query.OrderBy(u => u.Email).ThenBy(u => u.Id),
            ("email", false) => query.OrderByDescending(u => u.Email).ThenBy(u => u.Id),
            ("status", true) => query.OrderBy(u => u.Status).ThenByDescending(u => u.LastLoginAt).ThenBy(u => u.Id),
            ("status", false) => query.OrderByDescending(u => u.Status).ThenByDescending(u => u.LastLoginAt).ThenBy(u => u.Id),
            ("createdat", true) => query.OrderBy(u => u.CreatedAt).ThenBy(u => u.Id),
            ("createdat", false) => query.OrderByDescending(u => u.CreatedAt).ThenBy(u => u.Id),
            (_, true) => query.OrderBy(u => u.LastLoginAt == null).ThenBy(u => u.LastLoginAt).ThenBy(u => u.Id),
            _ => query.OrderBy(u => u.LastLoginAt == null).ThenByDescending(u => u.LastLoginAt).ThenBy(u => u.Id)
        };

    private static string CanonicalSortName(string normalized) => normalized switch
    {
        "name" => "name",
        "email" => "email",
        "status" => "status",
        "createdat" => "createdAt",
        _ => "lastLoginAt"
    };

    private static string EscapeLikePattern(string input) =>
        input.Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");
}
