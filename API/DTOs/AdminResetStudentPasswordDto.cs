namespace API.DTOs
{
    public class AdminResetStudentPasswordDto
    {
        public string StudentEmail { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }
}