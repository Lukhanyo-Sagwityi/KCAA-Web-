namespace API.DTOs
{
    public class LoginStudentDto
    {
        public string StudentEmail { get; set; } = string.Empty;

        public string Password { get; set; } = string.Empty;
    }
}