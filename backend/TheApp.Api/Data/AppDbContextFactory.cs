using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using TheApp.Api.Configuration;

namespace TheApp.Api.Data;

public sealed class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        EnvLoader.LoadFromAncestors(Directory.GetCurrentDirectory());

        var rawConnection = Environment.GetEnvironmentVariable("DATABASE_URL")
            ?? "Host=localhost;Database=design_time;Username=postgres;Password=postgres";

        var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
        optionsBuilder.UseNpgsql(DatabaseConnectionParser.Normalize(rawConnection));

        return new AppDbContext(optionsBuilder.Options);
    }
}
