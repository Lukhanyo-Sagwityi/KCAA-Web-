namespace API.DTOs
{
    public class RegisterStudentDto
    {
        public string StudentNumber { get; set; } = string.Empty;

        public string FirstName { get; set; } = string.Empty;

        public string Surname { get; set; } = string.Empty;

        public string StudentEmail { get; set; } = string.Empty;

        public string IdNumber { get; set; } = string.Empty;

        public string ResidenceLocation { get; set; } = string.Empty;

        public string Password { get; set; } = string.Empty;

        public bool TermsAccepted { get; set; }

        public string TermsVersion { get; set; } = "1.0";
    }
}