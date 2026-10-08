using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace API.SqlServerMigrations.Migrations
{
    /// <inheritdoc />
    public partial class AddStudentTermsAndPasswordReset : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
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

            migrationBuilder.AddColumn<bool>(
                name: "TermsAccepted",
                table: "Students",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "TermsAcceptedAt",
                table: "Students",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TermsVersion",
                table: "Students",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PasswordResetCodeExpiresAt",
                table: "Students");

            migrationBuilder.DropColumn(
                name: "PasswordResetCodeHash",
                table: "Students");

            migrationBuilder.DropColumn(
                name: "TermsAccepted",
                table: "Students");

            migrationBuilder.DropColumn(
                name: "TermsAcceptedAt",
                table: "Students");

            migrationBuilder.DropColumn(
                name: "TermsVersion",
                table: "Students");
        }
    }
}
