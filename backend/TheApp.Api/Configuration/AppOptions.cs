namespace TheApp.Api.Configuration;

public sealed class AppOptions
{
    public required string ConnectionString { get; init; }
    public required string JwtSecret { get; init; }
    public string JwtIssuer { get; init; } = "TheApp.Api";
    public string JwtAudience { get; init; } = "TheApp.Client";
    public int JwtExpiryHours { get; init; } = 12;
    public int JwtRememberMeDays { get; init; } = 30;
    public string? FrontendUrl { get; init; }
    public string[] CorsOrigins { get; init; } = [];
    public bool RunMigrationsOnStartup { get; init; } = true;
    public SmtpOptions Smtp { get; init; } = new();

    public static AppOptions Load(IConfiguration configuration)
    {
        var rawDatabaseUrl = Environment.GetEnvironmentVariable("DATABASE_URL")
            ?? configuration.GetConnectionString("DefaultConnection");

        if (string.IsNullOrWhiteSpace(rawDatabaseUrl))
        {
            throw new InvalidOperationException(
                "Missing required database configuration. Set DATABASE_URL or ConnectionStrings__DefaultConnection.");
        }

        var jwtSecret = Environment.GetEnvironmentVariable("JWT_SECRET")
            ?? configuration["Jwt:Secret"];

        if (string.IsNullOrWhiteSpace(jwtSecret) || jwtSecret.Length < 32)
        {
            throw new InvalidOperationException(
                "Missing or weak JWT_SECRET. Provide at least 32 characters via the JWT_SECRET environment variable.");
        }

        var frontendUrl = NullIfEmpty(Environment.GetEnvironmentVariable("FRONTEND_URL") ?? configuration["App:FrontendUrl"]);
        var rawOrigins = Environment.GetEnvironmentVariable("CORS_ORIGINS") ?? configuration["App:CorsOrigins"] ?? string.Empty;
        var corsOrigins = rawOrigins
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(origin => origin.TrimEnd('/'))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();

        return new AppOptions
        {
            ConnectionString = DatabaseConnectionParser.Normalize(rawDatabaseUrl),
            JwtSecret = jwtSecret,
            JwtIssuer = configuration["Jwt:Issuer"] ?? "TheApp.Api",
            JwtAudience = configuration["Jwt:Audience"] ?? "TheApp.Client",
            JwtExpiryHours = ParsePositiveInt("JWT_EXPIRY_HOURS", configuration["Jwt:ExpiryHours"], 12),
            JwtRememberMeDays = ParsePositiveInt("JWT_REMEMBER_ME_DAYS", configuration["Jwt:RememberMeDays"], 30),
            FrontendUrl = frontendUrl?.TrimEnd('/'),
            CorsOrigins = corsOrigins,
            RunMigrationsOnStartup = ParseBool("RUN_MIGRATIONS_ON_STARTUP", configuration["App:RunMigrationsOnStartup"], true),
            Smtp = SmtpOptions.Load(configuration)
        };
    }

    private static int ParsePositiveInt(string envKey, string? fallback, int defaultValue)
    {
        var raw = Environment.GetEnvironmentVariable(envKey) ?? fallback;
        return int.TryParse(raw, out var value) && value > 0 ? value : defaultValue;
    }

    private static bool ParseBool(string envKey, string? fallback, bool defaultValue)
    {
        var raw = Environment.GetEnvironmentVariable(envKey) ?? fallback;
        return bool.TryParse(raw, out var value) ? value : defaultValue;
    }

    private static string? NullIfEmpty(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}

public sealed class SmtpOptions
{
    public string? Host { get; init; }
    public int Port { get; init; } = 587;
    public string? User { get; init; }
    public string? Password { get; init; }
    public string? From { get; init; }
    public string FromName { get; init; } = "The App";
    public bool UseSsl { get; init; }

    public bool IsConfigured =>
        !string.IsNullOrWhiteSpace(Host) &&
        !string.IsNullOrWhiteSpace(From);

    public static SmtpOptions Load(IConfiguration configuration)
    {
        var portRaw = Environment.GetEnvironmentVariable("SMTP_PORT") ?? configuration["Smtp:Port"];
        var useSslRaw = Environment.GetEnvironmentVariable("SMTP_USE_SSL") ?? configuration["Smtp:UseSsl"];

        return new SmtpOptions
        {
            Host = NullIfEmpty(Environment.GetEnvironmentVariable("SMTP_HOST") ?? configuration["Smtp:Host"]),
            Port = int.TryParse(portRaw, out var port) && port > 0 ? port : 587,
            User = NullIfEmpty(Environment.GetEnvironmentVariable("SMTP_USER") ?? configuration["Smtp:User"]),
            Password = NullIfEmpty(Environment.GetEnvironmentVariable("SMTP_PASS") ?? configuration["Smtp:Pass"]),
            From = NullIfEmpty(Environment.GetEnvironmentVariable("SMTP_FROM") ?? configuration["Smtp:From"]),
            FromName = NullIfEmpty(Environment.GetEnvironmentVariable("SMTP_FROM_NAME") ?? configuration["Smtp:FromName"]) ?? "The App",
            UseSsl = bool.TryParse(useSslRaw, out var useSsl) && useSsl
        };
    }

    private static string? NullIfEmpty(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
