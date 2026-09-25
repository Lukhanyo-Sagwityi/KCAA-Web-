namespace API.Models
{
    public class InvestigationNote
    {
        public int InvestigationNoteId { get; set; }

        public int DigitalReportId { get; set; }

        public DigitalReport? DigitalReport { get; set; }

        public int SecurityOfficerId { get; set; }

        public SecurityOfficer? SecurityOfficer { get; set; }

        public string NoteText { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}