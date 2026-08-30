namespace API.DTOs
{
    public class AuthResponseDto
    {
        public string Token { get; set; } = string.Empty;

        public int UserId { get; set; }

        public string Email { get; set; } = string.Empty;

        public string Role { get; set; } = string.Empty;

        public string FullName { get; set; } = string.Empty;

        public string StudentNumber { get; set; } = string.Empty;

        public string ResidenceLocation { get; set; } = string.Empty;
    }
}