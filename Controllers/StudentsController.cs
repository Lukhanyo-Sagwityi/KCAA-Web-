using System.Security.Cryptography;
using System.Text;
using API.Data;
using API.DTOs;
using API.Models;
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

        [HttpPost("register")]
        public async Task<IActionResult> RegisterStudent(RegisterStudentDto dto)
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
                return BadRequest("Student number or email already exists.");
            }

            var student = new Student
            {
                StudentNumber = dto.StudentNumber,
                FirstName = dto.FirstName,
                Surname = dto.Surname,
                StudentEmail = dto.StudentEmail,
                IdNumber = dto.IdNumber,
                ResidenceLocation = dto.ResidenceLocation,
               PasswordHash = HashPassword(dto.Password)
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
        [HttpPost("login")]
public async Task<IActionResult> LoginStudent(LoginStudentDto dto)
{
    if (string.IsNullOrWhiteSpace(dto.StudentEmail) ||
        string.IsNullOrWhiteSpace(dto.Password))
    {
        return BadRequest("Student email and password are required.");
    }

    var student = await _context.Students
        .FirstOrDefaultAsync(s => s.StudentEmail == dto.StudentEmail);

    if (student == null)
    {
        return Unauthorized("Invalid email or password.");
    }

    var hashedPassword = HashPassword(dto.Password);

    if (student.PasswordHash != hashedPassword)
    {
        return Unauthorized("Invalid email or password.");
    }

    if (!student.IsActive)
    {
        return Unauthorized("This account has been disabled.");
    }

  var token = Guid.NewGuid().ToString();

return Ok(new
{
    message = "Login successful.",
    token = token,
    studentId = student.StudentId,
    studentNumber = student.StudentNumber,
    firstName = student.FirstName,
    surname = student.Surname,
    studentEmail = student.StudentEmail,
    residenceLocation = student.ResidenceLocation
});
}
        private string HashPassword(string password)
       {
        using var sha256 = SHA256.Create();

        var passwordBytes = Encoding.UTF8.GetBytes(password);
        var hashBytes = sha256.ComputeHash(passwordBytes);

       return Convert.ToBase64String(hashBytes);
      }
    }
}