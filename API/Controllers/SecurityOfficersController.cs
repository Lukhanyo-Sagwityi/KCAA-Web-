using API.Data;
using API.DTOs;
using API.Models;
using API.Helpers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;


namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SecurityOfficersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public SecurityOfficersController(AppDbContext context)
        {
            _context = context;
        }
        [Authorize(Roles = "Admin")]
        [HttpPost("register")]
        public async Task<IActionResult> RegisterSecurityOfficer(RegisterSecurityOfficerDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.FullName) ||
                string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.Password))
            {
                return BadRequest("Full name, email, and password are required.");
            }

            var existingOfficer = await _context.SecurityOfficers
                .FirstOrDefaultAsync(o => o.Email == dto.Email.Trim().ToLower());

            if (existingOfficer != null)
            {
                return BadRequest("A security officer with this email already exists.");
            }

         var role = string.IsNullOrWhiteSpace(dto.Role) ? "Officer": dto.Role.Trim();

          var allowedRoles = new[] { "Officer", "Admin" };

         if (!allowedRoles.Contains(role, StringComparer.OrdinalIgnoreCase))
        {
           return BadRequest("Invalid role. Allowed roles are Officer or Admin.");
        }

         var normalizedRole = role.Equals("Admin", StringComparison.OrdinalIgnoreCase)
           ? "Admin": "Officer";

          var officer = new SecurityOfficer
        {
         FullName = dto.FullName.Trim(),
         Email = dto.Email.Trim().ToLower(),
        PasswordHash = PasswordHelper.HashPassword(dto.Password),
        Role = normalizedRole,
         IsActive = true,
         CreatedAt = DateTime.UtcNow
         };

            _context.SecurityOfficers.Add(officer);
            await _context.SaveChangesAsync();

        return Ok(new
         {
         message = "Security officer registered successfully.",
         securityOfficerId = officer.SecurityOfficerId,
         fullName = officer.FullName,
         email = officer.Email,
         role = officer.Role,
         createdAt = officer.CreatedAt
        });
        }
        [Authorize(Roles = "Admin")]
        [HttpGet]
        public async Task<IActionResult> GetSecurityOfficers()
       {
        var officers = await _context.SecurityOfficers.OrderByDescending(o => o.SecurityOfficerId)
        .Select(o => new
        {
            o.SecurityOfficerId,
            o.FullName,
            o.Email,
            o.Role,
            o.IsActive
        }).ToListAsync();

           return Ok(officers);
       }
       [Authorize(Roles = "Admin")]
       [HttpPatch("{id}/status")]
       public async Task<IActionResult> UpdateSecurityOfficerStatus(int id, UpdateSecurityOfficerStatusDto dto)
{
        var officer = await _context.SecurityOfficers.FindAsync(id);

       if (officer == null)
      {
         return NotFound("Security officer not found.");
       }

          officer.IsActive = dto.IsActive;

         await _context.SaveChangesAsync();

       return Ok(new
      {
        message = dto.IsActive ? "Security officer activated successfully."
            : "Security officer deactivated successfully.",
        officer.SecurityOfficerId,
        officer.FullName,
        officer.Email,
        officer.Role,
        officer.IsActive
     });
     }
        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<IActionResult> LoginSecurityOfficer(LoginSecurityOfficerDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.Password))
            {
                return BadRequest("Email and password are required.");
            }

            var officer = await _context.SecurityOfficers
               .FirstOrDefaultAsync(o => o.Email == dto.Email.Trim().ToLower());

            if (officer == null)
            {
                return Unauthorized("Invalid email or password.");
            }

            var hashedPassword = PasswordHelper.HashPassword(dto.Password);

            if (officer.PasswordHash != hashedPassword)
            {
                return Unauthorized("Invalid email or password.");
            }

            if (!officer.IsActive)
            {
                return Unauthorized("This account has been disabled.");
            }

           var token = JwtTokenHelper.GenerateToken(
    configuration: HttpContext.RequestServices.GetRequiredService<IConfiguration>(),
    userId: officer.SecurityOfficerId,
    email: officer.Email,
    role: officer.Role,
    fullName: officer.FullName
);
            return Ok(new
            {
                message = "Login successful.",
                token = token,
                securityOfficerId = officer.SecurityOfficerId,
                fullName = officer.FullName,
                email = officer.Email,
                role = officer.Role
            });
        }
    }
}