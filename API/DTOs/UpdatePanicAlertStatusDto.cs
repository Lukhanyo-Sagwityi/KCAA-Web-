namespace API.DTOs
{
    public class UpdatePanicAlertStatusDto
    {
        public string AlertStatus { get; set; } = string.Empty;

        public string? Notes { get; set; }
    }
}