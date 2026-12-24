using Microsoft.AspNetCore.WebUtilities;
using Npgsql;

namespace TheApp.Api.Configuration;

public static class DatabaseConnectionParser
{
    public static string Normalize(string rawValue)
    {
        if (string.IsNullOrWhiteSpace(rawValue))
        {
            throw new InvalidOperationException("DATABASE_URL is required and cannot be empty.");
        }

        if (!rawValue.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase) &&
            !rawValue.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase))
        {
            return rawValue;
        }

        var uri = new Uri(rawValue);
        var userInfoParts = uri.UserInfo.Split(':', 2);
        var username = userInfoParts.Length > 0 ? Uri.UnescapeDataString(userInfoParts[0]) : string.Empty;
        var password = userInfoParts.Length > 1 ? Uri.UnescapeDataString(userInfoParts[1]) : string.Empty;
        var database = uri.AbsolutePath.TrimStart('/');

        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.IsDefaultPort || uri.Port <= 0 ? 5432 : uri.Port,
            Username = username,
            Password = password,
            Database = database,
            Pooling = true,
            Timeout = 15,
            CommandTimeout = 30
        };

        if (!string.IsNullOrEmpty(uri.Query))
        {
            var query = QueryHelpers.ParseQuery(uri.Query);
            if (query.TryGetValue("sslmode", out var sslModeValue) &&
                Enum.TryParse<SslMode>(sslModeValue.ToString(), ignoreCase: true, out var sslMode))
            {
                builder.SslMode = sslMode;
            }
            if (query.TryGetValue("channel_binding", out var channelBindingValue) &&
                Enum.TryParse<ChannelBinding>(channelBindingValue.ToString(), ignoreCase: true, out var channelBinding))
            {
                builder.ChannelBinding = channelBinding;
            }
        }

        return builder.ConnectionString;
    }
}
