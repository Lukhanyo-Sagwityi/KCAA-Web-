namespace API.Models
{
    public class DigitalReport
    {
        public int DigitalReportId { get; set; }

        public string CaseNumber { get; set; } = string.Empty;

        public string ReporterFullName { get; set; } = string.Empty;

        public string ReporterEmail { get; set; } = string.Empty;

        public string ReporterPhone { get; set; } = string.Empty;

        public string IncidentType { get; set; } = string.Empty;

        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public string IncidentLocation { get; set; } = string.Empty;

        public string? EvidenceFilePath { get; set; }

        public string CaseStatus { get; set; } = "SUBMITTED";

        public int? AssignedOfficerId { get; set; }

        public SecurityOfficer? AssignedOfficer { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }
    }
}