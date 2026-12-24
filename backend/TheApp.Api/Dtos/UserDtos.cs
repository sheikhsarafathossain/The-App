using System.ComponentModel.DataAnnotations;

namespace TheApp.Api.Dtos;

public sealed record ActivityPointDto(string Date, int Count);

public sealed record UserListItemDto(
    Guid Id,
    string Name,
    string Email,
    string? Title,
    string? Company,
    string Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? LastLoginAt,
    DateTimeOffset? LastActivityAt,
    IReadOnlyList<ActivityPointDto> Activity
);

public sealed record UserListResponse(
    IReadOnlyList<UserListItemDto> Items,
    int TotalCount,
    int UnverifiedCount,
    string SortBy,
    string SortDirection
);

public sealed class UserIdsRequest
{
    [Required(ErrorMessage = "Select at least one user.")]
    [MinLength(1, ErrorMessage = "Select at least one user.")]
    public List<Guid> UserIds { get; set; } = [];
}

public sealed record BulkActionResponse(
    int AffectedCount,
    bool SelfAffected,
    string Message
);

public sealed record ApiErrorResponse(
    string Code,
    string Message,
    IDictionary<string, string[]>? Errors = null
);
