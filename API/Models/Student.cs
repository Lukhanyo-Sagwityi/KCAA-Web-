namespace API.Models
{
    public class Student
    {
        public int StudentId { get; set; }

        public string StudentNumber { get; set; } = string.Empty;

        public string FirstName { get; set; } = string.Empty;

        public string Surname { get; set; } = string.Empty;

        public string StudentEmail { get; set; } = string.Empty;

        public string IdNumber { get; set; } = string.Empty;

        public string ResidenceLocation { get; set; } = string.Empty;

        public string PasswordHash { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public bool IsActive { get; set; } = true;

        public bool TermsAccepted { get; set; } = false;

        public DateTime? TermsAcceptedAt { get; set; }

        public string? TermsVersion { get; set; }
        public bool MustChangePassword { get; set; } = false;

public DateTime? TemporaryPasswordExpiresAt { get; set; }
    }
}