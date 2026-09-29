namespace API.Models
{
    public class Hotspot
    {
        public int HotspotId { get; set; }

        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public decimal Latitude { get; set; }

        public decimal Longitude { get; set; }

        public string RiskLevel { get; set; } = string.Empty;

        public double GeofenceRadiusMeters { get; set; } = 200.0;

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}