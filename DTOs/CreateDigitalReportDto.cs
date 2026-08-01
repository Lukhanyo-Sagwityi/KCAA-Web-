namespace API.DTOs
{
    public class CreateDigitalReportDto
    {
        public string ReporterFullName { get; set; } = string.Empty;

        public string ReporterEmail { get; set; } = string.Empty;

        public string ReporterPhone { get; set; } = string.Empty;

        public string IncidentType { get; set; } = string.Empty;

        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public string IncidentLocation { get; set; } = string.Empty;

        public IFormFile? EvidenceFile { get; set; }
    }
}