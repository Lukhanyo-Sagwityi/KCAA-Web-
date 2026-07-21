using API.Data;
using API.DTOs;
using API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PanicAlertsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public PanicAlertsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> CreatePanicAlert(CreatePanicAlertDto dto)
        {
            if (dto.StudentId <= 0)
            {
                return BadRequest("StudentId is required.");
            }

            if (string.IsNullOrWhiteSpace(dto.TriggerMethod))
            {
                return BadRequest("Trigger method is required.");
            }

            var studentExists = await _context.Students
                .AnyAsync(s => s.StudentId == dto.StudentId && s.IsActive);

            if (!studentExists)
            {
                return NotFound("Student not found or inactive.");
            }

            var panicAlert = new PanicAlert
            {
                StudentId = dto.StudentId,
                Latitude = dto.Latitude,
                Longitude = dto.Longitude,
                TriggerMethod = dto.TriggerMethod,
                AlertStatus = "New"
            };

            _context.PanicAlerts.Add(panicAlert);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Panic alert created successfully.",
                panicAlertId = panicAlert.PanicAlertId,
                status = panicAlert.AlertStatus,
                createdAt = panicAlert.CreatedAt
            });
        }

        [HttpGet]
        public async Task<IActionResult> GetPanicAlerts()
        {
            var panicAlerts = await _context.PanicAlerts
                .Include(p => p.Student)
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new
                {
                    p.PanicAlertId,
                    p.StudentId,
                    StudentName = p.Student != null ? p.Student.FirstName + " " + p.Student.Surname : "Unknown",
                    StudentNumber = p.Student != null ? p.Student.StudentNumber : "Unknown",
                    StudentEmail = p.Student != null ? p.Student.StudentEmail : "Unknown",
                    ResidenceLocation = p.Student != null ? p.Student.ResidenceLocation : "Unknown",
                    p.Latitude,
                    p.Longitude,
                    p.TriggerMethod,
                    p.AlertStatus,
                    p.CreatedAt
                })
                .ToListAsync();

            return Ok(panicAlerts);
        }
    }
}