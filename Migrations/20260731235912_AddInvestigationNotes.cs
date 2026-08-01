using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace API.Migrations
{
    /// <inheritdoc />
    public partial class AddInvestigationNotes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "InvestigationNotes",
                columns: table => new
                {
                    InvestigationNoteId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    DigitalReportId = table.Column<int>(type: "INTEGER", nullable: false),
                    SecurityOfficerId = table.Column<int>(type: "INTEGER", nullable: false),
                    NoteText = table.Column<string>(type: "TEXT", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InvestigationNotes", x => x.InvestigationNoteId);
                    table.ForeignKey(
                        name: "FK_InvestigationNotes_DigitalReports_DigitalReportId",
                        column: x => x.DigitalReportId,
                        principalTable: "DigitalReports",
                        principalColumn: "DigitalReportId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_InvestigationNotes_SecurityOfficers_SecurityOfficerId",
                        column: x => x.SecurityOfficerId,
                        principalTable: "SecurityOfficers",
                        principalColumn: "SecurityOfficerId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_InvestigationNotes_DigitalReportId",
                table: "InvestigationNotes",
                column: "DigitalReportId");

            migrationBuilder.CreateIndex(
                name: "IX_InvestigationNotes_SecurityOfficerId",
                table: "InvestigationNotes",
                column: "SecurityOfficerId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "InvestigationNotes");
        }
    }
}
