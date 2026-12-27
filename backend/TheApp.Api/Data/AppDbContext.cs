using Microsoft.EntityFrameworkCore;
using TheApp.Api.Models;

namespace TheApp.Api.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<UserActivity> UserActivities => Set<UserActivity>();
    public DbSet<EmailVerificationToken> EmailVerificationTokens => Set<EmailVerificationToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("users");
            entity.HasKey(u => u.Id).HasName("pk_users");

            entity.Property(u => u.Id).HasColumnName("id");
            entity.Property(u => u.Name).HasColumnName("name").HasMaxLength(120).IsRequired();
            entity.Property(u => u.Email).HasColumnName("email").HasMaxLength(254).IsRequired();
            entity.Property(u => u.PasswordHash).HasColumnName("password_hash").IsRequired();
            entity.Property(u => u.Title).HasColumnName("title").HasMaxLength(120);
            entity.Property(u => u.Company).HasColumnName("company").HasMaxLength(120);
            entity.Property(u => u.Status)
                .HasColumnName("status")
                .HasConversion<string>()
                .HasMaxLength(20)
                .IsRequired();
            entity.Property(u => u.EmailVerifiedAt).HasColumnName("email_verified_at");
            entity.Property(u => u.CreatedAt).HasColumnName("created_at").IsRequired();
            entity.Property(u => u.LastLoginAt).HasColumnName("last_login_at");
            entity.Property(u => u.LastActivityAt).HasColumnName("last_activity_at");

            // Explicit unique index separate from the primary key guarantees email uniqueness under concurrency.
            entity.HasIndex(u => u.Email)
                .IsUnique()
                .HasDatabaseName("ix_users_email_unique");

            entity.HasIndex(u => u.LastLoginAt)
                .HasDatabaseName("ix_users_last_login_at");

            entity.HasIndex(u => u.Status)
                .HasDatabaseName("ix_users_status");
        });

        modelBuilder.Entity<UserActivity>(entity =>
        {
            entity.ToTable("user_activities");
            entity.HasKey(a => a.Id).HasName("pk_user_activities");

            entity.Property(a => a.Id).HasColumnName("id").UseIdentityByDefaultColumn();
            entity.Property(a => a.UserId).HasColumnName("user_id").IsRequired();
            entity.Property(a => a.ActivityDate).HasColumnName("activity_date").IsRequired();
            entity.Property(a => a.EventCount).HasColumnName("event_count").IsRequired();

            entity.HasIndex(a => new { a.UserId, a.ActivityDate })
                .IsUnique()
                .HasDatabaseName("ix_user_activities_user_date_unique");

            entity.HasOne(a => a.User)
                .WithMany(u => u.Activities)
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("fk_user_activities_users");
        });

        modelBuilder.Entity<EmailVerificationToken>(entity =>
        {
            entity.ToTable("email_verification_tokens");
            entity.HasKey(t => t.Id).HasName("pk_email_verification_tokens");

            entity.Property(t => t.Id).HasColumnName("id");
            entity.Property(t => t.UserId).HasColumnName("user_id").IsRequired();
            entity.Property(t => t.TokenHash).HasColumnName("token_hash").HasMaxLength(64).IsRequired();
            entity.Property(t => t.ExpiresAt).HasColumnName("expires_at").IsRequired();
            entity.Property(t => t.CreatedAt).HasColumnName("created_at").IsRequired();
            entity.Property(t => t.UsedAt).HasColumnName("used_at");

            entity.HasIndex(t => t.TokenHash)
                .IsUnique()
                .HasDatabaseName("ix_email_verification_tokens_hash_unique");

            entity.HasOne(t => t.User)
                .WithMany(u => u.VerificationTokens)
                .HasForeignKey(t => t.UserId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("fk_email_verification_tokens_users");
        });
    }
}
