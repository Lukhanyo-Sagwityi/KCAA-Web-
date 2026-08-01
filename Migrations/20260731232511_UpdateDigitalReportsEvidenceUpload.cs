using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace API.Migrations
{
    /// <inheritdoc />
    public partial class UpdateDigitalReportsEvidenceUpload : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Latitude",
                table: "DigitalReports");

            migrationBuilder.RenameColumn(
                name: "Longitude",
                table: "DigitalReports",
                newName: "EvidenceFilePath");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "EvidenceFilePath",
                table: "DigitalReports",
                newName: "Longitude");

            migrationBuilder.AddColumn<decimal>(
                name: "Latitude",
                table: "DigitalReports",
                type: "TEXT",
                nullable: true);
        }
    }
}
