using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using TheApp.Api.Data;
using TheApp.Api.Dtos;
using TheApp.Api.Models;

namespace TheApp.Api.Middleware;

public sealed record ActiveUserContext(Guid Id, string Email, string Name, UserStatus Status);

public sealed class ActiveUserMiddleware(RequestDelegate next)
{
    public const string HttpContextItemKey = "ActiveUserContext";

    private static readonly JsonSerializerOptions SerializerOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public async Task InvokeAsync(HttpContext context, AppDbContext dbContext)
    {
        var endpoint = context.GetEndpoint();
        if (endpoint is null ||
            endpoint.Metadata.GetMetadata<IAllowAnonymous>() is not null ||
            endpoint.Metadata.GetMetadata<IAuthorizeData>() is null)
        {
            await next(context);
            return;
        }

        if (context.User.Identity?.IsAuthenticated != true)
        {
            await WriteUnauthorizedAsync(context, "UNAUTHENTICATED", "Please sign in to continue.");
            return;
        }

        var rawUserId = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(rawUserId, out var userId))
        {
            await WriteUnauthorizedAsync(context, "UNAUTHENTICATED", "Invalid session. Please sign in again.");
            return;
        }

        var user = await dbContext.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => new ActiveUserContext(u.Id, u.Email, u.Name, u.Status))
            .FirstOrDefaultAsync(context.RequestAborted);

        if (user is null)
        {
            await WriteUnauthorizedAsync(
                context,
                "ACCOUNT_DELETED",
                "Your account no longer exists. Please register or sign in with another account.");
            return;
        }

        if (user.Status == UserStatus.Blocked)
        {
            await WriteUnauthorizedAsync(
                context,
                "ACCOUNT_BLOCKED",
                "Your account has been blocked.");
            return;
        }

        context.Items[HttpContextItemKey] = user;
        await next(context);
    }

    private static async Task WriteUnauthorizedAsync(HttpContext context, string code, string message)
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        context.Response.ContentType = "application/json";
        var payload = new ApiErrorResponse(code, message);
        await context.Response.WriteAsync(JsonSerializer.Serialize(payload, SerializerOptions));
    }
}
