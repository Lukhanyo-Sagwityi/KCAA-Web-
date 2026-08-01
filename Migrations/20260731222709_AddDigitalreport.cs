using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace API.Migrations
{
    /// <inheritdoc />
    public partial class AddDigitalreport : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "DigitalReports",
                columns: table => new
                {
                    DigitalReportId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    CaseNumber = table.Column<string>(type: "TEXT", nullable: false),
                    ReporterFullName = table.Column<string>(type: "TEXT", nullable: false),
                    ReporterEmail = table.Column<string>(type: "TEXT", nullable: false),
                    ReporterPhone = table.Column<string>(type: "TEXT", nullable: false),
                    IncidentType = table.Column<string>(type: "TEXT", nullable: false),
                    Title = table.Column<string>(type: "TEXT", nullable: false),
                    Description = table.Column<string>(type: "TEXT", nullable: false),
                    IncidentLocation = table.Column<string>(type: "TEXT", nullable: false),
                    Latitude = table.Column<decimal>(type: "TEXT", nullable: true),
                    Longitude = table.Column<decimal>(type: "TEXT", nullable: true),
                    CaseStatus = table.Column<string>(type: "TEXT", nullable: false),
                    AssignedOfficerId = table.Column<int>(type: "INTEGER", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "TEXT", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DigitalReports", x => x.DigitalReportId);
                    table.ForeignKey(
                        name: "FK_DigitalReports_SecurityOfficers_AssignedOfficerId",
                        column: x => x.AssignedOfficerId,
                        principalTable: "SecurityOfficers",
                        principalColumn: "SecurityOfficerId");
                });

            migrationBuilder.CreateIndex(
                name: "IX_DigitalReports_AssignedOfficerId",
                table: "DigitalReports",
                column: "AssignedOfficerId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DigitalReports");
        }
    }
}
