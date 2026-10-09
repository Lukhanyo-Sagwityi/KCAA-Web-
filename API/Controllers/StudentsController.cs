using API.Data;
using API.DTOs;
using API.Helpers;
using API.Models;
using System.Security.Cryptography;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StudentsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public StudentsController(AppDbContext context)
        {
            _context = context;
        }

        [AllowAnonymous]
        [HttpPost("register")]
        public async Task<IActionResult> RegisterStudent(
            RegisterStudentDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.StudentNumber) ||
                string.IsNullOrWhiteSpace(dto.FirstName) ||
                string.IsNullOrWhiteSpace(dto.Surname) ||
                string.IsNullOrWhiteSpace(dto.StudentEmail) ||
                string.IsNullOrWhiteSpace(dto.IdNumber) ||
                string.IsNullOrWhiteSpace(dto.ResidenceLocation) ||
                string.IsNullOrWhiteSpace(dto.Password))
            {
                return BadRequest("All fields are required.");
            }

            var existingStudent = await _context.Students
                .FirstOrDefaultAsync(s =>
                    s.StudentNumber == dto.StudentNumber ||
                    s.StudentEmail == dto.StudentEmail);

            if (existingStudent != null)
            {
                return BadRequest(
                    "Student number or email already exists.");
            }
            if (!dto.TermsAccepted)
{
    return BadRequest(
        "You must accept the Terms & Conditions before registering."
    );
}

            var student = new Student
{
    StudentNumber = dto.StudentNumber.Trim(),
    FirstName = dto.FirstName.Trim(),
    Surname = dto.Surname.Trim(),
    StudentEmail = dto.StudentEmail.Trim().ToLowerInvariant(),
    IdNumber = dto.IdNumber.Trim(),
    ResidenceLocation = dto.ResidenceLocation.Trim(),
    PasswordHash = PasswordHelper.HashPassword(dto.Password),
    TermsAccepted = true,
    TermsAcceptedAt = DateTime.UtcNow,
    TermsVersion = dto.TermsVersion
};
            _context.Students.Add(student);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Student registered successfully.",
                studentId = student.StudentId,
                studentName = student.FirstName,
                studentEmail = student.StudentEmail
            });
        }

        [Authorize(Roles = "Admin")]
        [HttpGet]
        public async Task<IActionResult> GetStudents()
        {
            var students = await _context.Students
                .OrderByDescending(s => s.StudentId)
                .Select(s => new
                {
                    s.StudentId,
                    s.StudentNumber,
                    s.FirstName,
                    s.Surname,
                    s.StudentEmail,
                    s.ResidenceLocation,
                    s.CreatedAt,
                    s.IsActive
                })
                .ToListAsync();

            return Ok(students);
        }

        [Authorize(Roles = "Admin")]
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStudentStatus(
            int id,
            UpdateStudentStatusDto dto)
        {
            var student = await _context.Students.FindAsync(id);

            if (student == null)
            {
                return NotFound("Student not found.");
            }

            student.IsActive = dto.IsActive;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = dto.IsActive
                    ? "Student activated successfully."
                    : "Student deactivated successfully.",
                student.StudentId,
                student.StudentNumber,
                student.FirstName,
                student.Surname,
                student.StudentEmail,
                student.IsActive
            });
        }

        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<IActionResult> LoginStudent(
            LoginStudentDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.StudentEmail) ||
                string.IsNullOrWhiteSpace(dto.Password))
            {
                return BadRequest(
                    "Student email and password are required.");
            }

            var student = await _context.Students
                .FirstOrDefaultAsync(
                    s => s.StudentEmail == dto.StudentEmail);

            if (student == null)
            {
                return Unauthorized(
                    "Invalid email or password.");
            }

            var hashedPassword =
                PasswordHelper.HashPassword(dto.Password);

            if (student.PasswordHash != hashedPassword)
            {
                return Unauthorized(
                    "Invalid email or password.");
            }

            if (!student.IsActive)
            {
                return Unauthorized(
                    "This account has been disabled.");
            }
             if (
    student.MustChangePassword &&
    (
        student.TemporaryPasswordExpiresAt == null ||
        student.TemporaryPasswordExpiresAt <= DateTime.UtcNow
    )
)
{
    return Unauthorized(
        "Your temporary password has expired. Please contact a KCAA administrator for a new reset."
    );
}
            var token = JwtTokenHelper.GenerateToken(
                configuration: HttpContext.RequestServices
                    .GetRequiredService<IConfiguration>(),
                userId: student.StudentId,
                email: student.StudentEmail,
                role: "Student",
                fullName:
                    $"{student.FirstName} {student.Surname}"
            );

            return Ok(new
            {
                message = "Login successful.",
                token,
                studentId = student.StudentId,
                studentNumber = student.StudentNumber,
                firstName = student.FirstName,
                surname = student.Surname,
                studentEmail = student.StudentEmail,
                residenceLocation = student.ResidenceLocation,
                mustChangePassword = student.MustChangePassword,
            });
        }

       [Authorize(Roles = "Admin")]
[HttpPost("admin-reset-password")]
public async Task<IActionResult> AdminResetPassword(
    [FromBody] AdminResetStudentPasswordDto dto)
{
    if (string.IsNullOrWhiteSpace(dto.StudentEmail))
    {
        return BadRequest(
            "Student email is required."
        );
    }

    var normalizedEmail =
        dto.StudentEmail
            .Trim()
            .ToLowerInvariant();

    var student =
        await _context.Students
            .FirstOrDefaultAsync(
                s =>
                    s.StudentEmail ==
                    normalizedEmail
            );

    if (student == null)
    {
        return NotFound(
            "Student account not found."
        );
    }

    var randomBytes =
        RandomNumberGenerator.GetBytes(12);

    var randomPart =
        Convert
            .ToBase64String(randomBytes)
            .Replace("+", "")
            .Replace("/", "")
            .Replace("=", "");

    var temporaryPassword =
        $"Kcaa1!{randomPart}";

    student.PasswordHash =
        PasswordHelper.HashPassword(
            temporaryPassword
        );

    student.MustChangePassword =
        true;

    student.TemporaryPasswordExpiresAt =
        DateTime.UtcNow.AddMinutes(30);

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message =
            "Temporary password generated successfully.",

        temporaryPassword,

        expiresAt =
            student.TemporaryPasswordExpiresAt
    });
}
[Authorize(Roles = "Student")]
[HttpPost("change-temporary-password")]
public async Task<IActionResult> ChangeTemporaryPassword(
    [FromBody] ChangeStudentPasswordDto dto)
{
    var userIdClaim =
        User.FindFirst(
            ClaimTypes.NameIdentifier
        )?.Value;

    if (!int.TryParse(
        userIdClaim,
        out var studentId
    ))
    {
        return Unauthorized();
    }

    var student =
        await _context.Students
            .FirstOrDefaultAsync(
                s =>
                    s.StudentId ==
                    studentId
            );

    if (student == null)
    {
        return NotFound(
            "Student account not found."
        );
    }

    if (!student.MustChangePassword)
    {
        return BadRequest(
            "A password change is not currently required."
        );
    }

    if (
        student.TemporaryPasswordExpiresAt == null ||
        student.TemporaryPasswordExpiresAt <= DateTime.UtcNow
    )
    {
        return Unauthorized(
            "Your temporary password has expired."
        );
    }

    if (string.IsNullOrWhiteSpace(dto.NewPassword))
    {
        return BadRequest(
            "New password is required."
        );
    }

    if (dto.NewPassword.Length < 6)
    {
        return BadRequest(
            "Password must be at least 6 characters long."
        );
    }

    if (
        !dto.NewPassword.Any(char.IsUpper) ||
        !dto.NewPassword.Any(char.IsLower) ||
        !dto.NewPassword.Any(char.IsDigit)
    )
    {
        return BadRequest(
            "Password must include uppercase, lowercase, and a number."
        );
    }

    student.PasswordHash =
        PasswordHelper.HashPassword(
            dto.NewPassword
        );

    student.MustChangePassword =
        false;

    student.TemporaryPasswordExpiresAt =
        null;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message =
            "Password changed successfully."
    });
}
    }
}