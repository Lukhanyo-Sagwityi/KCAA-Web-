namespace API.Models
{
    public class PanicAlert
    {
        public int PanicAlertId { get; set; }

        public int StudentId { get; set; }

        public decimal? Latitude { get; set; }

        public decimal? Longitude { get; set; }

        public string TriggerMethod { get; set; } = string.Empty;

        public string AlertStatus { get; set; } = "New";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public Student? Student { get; set; }
    }
}