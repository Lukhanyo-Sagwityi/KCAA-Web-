using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace API.SqlServerMigrations.Migrations
{
    /// <inheritdoc />
    public partial class RemoveStudentPasswordResetFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PasswordResetCodeExpiresAt",
                table: "Students");

            migrationBuilder.DropColumn(
                name: "PasswordResetCodeHash",
                table: "Students");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "PasswordResetCodeExpiresAt",
                table: "Students",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PasswordResetCodeHash",
                table: "Students",
                type: "nvarchar(max)",
                nullable: true);
        }
    }
}
