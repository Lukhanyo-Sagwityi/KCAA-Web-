using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace API.SqlServerMigrations.Migrations
{
    /// <inheritdoc />
    public partial class AddStudentPasswordResetSecurity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "MustChangePassword",
                table: "Students",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "TemporaryPasswordExpiresAt",
                table: "Students",
                type: "datetime2",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "MustChangePassword",
                table: "Students");

            migrationBuilder.DropColumn(
                name: "TemporaryPasswordExpiresAt",
                table: "Students");
        }
    }
}
