namespace API.DTOs
{
    public class CreatePanicAlertDto
    {
        public int StudentId { get; set; }

        public decimal? Latitude { get; set; }

        public decimal? Longitude { get; set; }

        public string TriggerMethod { get; set; } = string.Empty;
    }
}