using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TheApp.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddUserEmailVerifiedAt : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "email_verified_at",
                table: "users",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.Sql(
                """
                UPDATE users AS u
                SET email_verified_at = COALESCE(
                    (
                        SELECT MIN(t.used_at)
                        FROM email_verification_tokens AS t
                        WHERE t.user_id = u.id AND t.used_at IS NOT NULL
                    ),
                    CASE WHEN u.status = 'Active' THEN u.created_at ELSE NULL END
                )
                WHERE u.email_verified_at IS NULL;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "email_verified_at",
                table: "users");
        }
    }
}
