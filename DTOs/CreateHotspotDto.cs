namespace API.DTOs
{
    public class CreateHotspotDto
    {
        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public decimal Latitude { get; set; }

        public decimal Longitude { get; set; }

        public string RiskLevel { get; set; } = string.Empty;
    }
}