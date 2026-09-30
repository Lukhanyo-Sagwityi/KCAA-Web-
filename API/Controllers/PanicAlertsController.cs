using API.Data;
using API.DTOs;
using API.Hubs;
using API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PanicAlertsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<PanicAlertHub> _hubContext;

        public PanicAlertsController(
            AppDbContext context,
            IHubContext<PanicAlertHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        [Authorize(Roles = "Student")]
        [HttpPost]
        public async Task<IActionResult> CreatePanicAlert(
            CreatePanicAlertDto dto)
        {
            var studentIdClaim =
                User.FindFirstValue(
                    ClaimTypes.NameIdentifier
                );

            if (string.IsNullOrWhiteSpace(
                studentIdClaim))
            {
                return Unauthorized(new
                {
                    message =
                        "Invalid token. Student ID was not found."
                });
            }

            if (!int.TryParse(
                studentIdClaim,
                out var studentId))
            {
                return Unauthorized(new
                {
                    message =
                        "Invalid token. Student ID is not valid."
                });
            }

            var studentExists =
                await _context.Students.AnyAsync(
                    s =>
                        s.StudentId == studentId &&
                        s.IsActive
                );

            if (!studentExists)
            {
                return NotFound(new
                {
                    message =
                        "Student account was not found or is inactive."
                });
            }

            if (
                dto.Latitude == 0 ||
                dto.Longitude == 0
            )
            {
                return BadRequest(new
                {
                    message =
                        "Latitude and longitude are required."
                });
            }

            if (string.IsNullOrWhiteSpace(
                dto.TriggerMethod))
            {
                return BadRequest(new
                {
                    message =
                        "Trigger method is required."
                });
            }

            var panicAlert =
                new PanicAlert
                {
                    StudentId = studentId,
                    Latitude = dto.Latitude,
                    Longitude = dto.Longitude,
                    TriggerMethod =
                        dto.TriggerMethod.Trim(),
                    AlertStatus = "NEW",
                    CreatedAt = DateTime.UtcNow
                };

            _context.PanicAlerts.Add(
                panicAlert
            );

            await _context.SaveChangesAsync();

            var student =
                await _context.Students
                    .FirstOrDefaultAsync(
                        s =>
                            s.StudentId ==
                            studentId
                    );

            var alertData = new
            {
                panicAlert.PanicAlertId,
                panicAlert.StudentId,

                StudentName =
                    student != null
                        ? student.FirstName +
                          " " +
                          student.Surname
                        : "Unknown",

                StudentNumber =
                    student?.StudentNumber ??
                    "Unknown",

                StudentEmail =
                    student?.StudentEmail ??
                    "Unknown",

                ResidenceLocation =
                    student?.ResidenceLocation ??
                    "Unknown",

                panicAlert.Latitude,
                panicAlert.Longitude,
                panicAlert.TriggerMethod,
                panicAlert.AlertStatus,
                panicAlert.CreatedAt
            };

            Console.WriteLine(
                $"SignalR: Broadcasting PanicAlertCreated for alert #{panicAlert.PanicAlertId}"
            );

            await _hubContext.Clients.All
                .SendAsync(
                    "PanicAlertCreated",
                    alertData
                );

            Console.WriteLine(
                $"SignalR: PanicAlertCreated broadcast completed for alert #{panicAlert.PanicAlertId}"
            );

            return Ok(new
            {
                message =
                    "Panic alert created successfully.",
                panicAlert.PanicAlertId,
                panicAlert.StudentId,
                panicAlert.Latitude,
                panicAlert.Longitude,
                panicAlert.TriggerMethod,
                panicAlert.AlertStatus,
                panicAlert.CreatedAt
            });
        }

        [Authorize(Roles = "Student")]
        [HttpPatch("{id}/location")]
        public async Task<IActionResult>
            UpdatePanicAlertLocation(
                int id,
                UpdatePanicAlertLocationDto dto)
        {
            var studentIdClaim =
                User.FindFirstValue(
                    ClaimTypes.NameIdentifier
                );

            if (
                string.IsNullOrWhiteSpace(
                    studentIdClaim
                ) ||
                !int.TryParse(
                    studentIdClaim,
                    out var studentId
                )
            )
            {
                return Unauthorized(new
                {
                    message =
                        "Invalid student token."
                });
            }

            if (
                dto.Latitude < -90 ||
                dto.Latitude > 90 ||
                dto.Longitude < -180 ||
                dto.Longitude > 180
            )
            {
                return BadRequest(new
                {
                    message =
                        "Invalid GPS coordinates."
                });
            }

            var panicAlert =
                await _context.PanicAlerts
                    .FirstOrDefaultAsync(
                        p =>
                            p.PanicAlertId == id &&
                            p.StudentId ==
                            studentId
                    );

            if (panicAlert == null)
            {
                return NotFound(new
                {
                    message =
                        "Panic alert was not found."
                });
            }

            if (
                panicAlert.AlertStatus ==
                    "RESOLVED" ||
                panicAlert.AlertStatus ==
                    "CANCELLED"
            )
            {
                return Conflict(new
                {
                    message =
                        "Location tracking has ended for this panic alert."
                });
            }

            panicAlert.Latitude =
                dto.Latitude;

            panicAlert.Longitude =
                dto.Longitude;

            await _context.SaveChangesAsync();

            var locationData = new
            {
                panicAlertId =
                    panicAlert.PanicAlertId,

                studentId =
                    panicAlert.StudentId,

                latitude =
                    panicAlert.Latitude,

                longitude =
                    panicAlert.Longitude,

                updatedAt =
                    DateTime.UtcNow
            };

            await _hubContext.Clients.All
                .SendAsync(
                    "PanicAlertLocationUpdated",
                    locationData
                );

            Console.WriteLine(
                $"SignalR: Live location updated for panic alert #{panicAlert.PanicAlertId}"
            );

            return Ok(new
            {
                message =
                    "Panic alert location updated successfully.",

                panicAlertId =
                    panicAlert.PanicAlertId,

                latitude =
                    panicAlert.Latitude,

                longitude =
                    panicAlert.Longitude,

                updatedAt =
                    locationData.updatedAt
            });
        }

        [Authorize(Roles = "Officer,Admin")]
        [HttpGet]
        public async Task<IActionResult>
            GetPanicAlerts()
        {
            var panicAlerts =
                await _context.PanicAlerts
                    .Include(p => p.Student)
                    .OrderByDescending(
                        p => p.CreatedAt
                    )
                    .Select(p => new
                    {
                        p.PanicAlertId,
                        p.StudentId,

                        StudentName =
                            p.Student != null
                                ? p.Student.FirstName +
                                  " " +
                                  p.Student.Surname
                                : "Unknown",

                        StudentNumber =
                            p.Student != null
                                ? p.Student.StudentNumber
                                : "Unknown",

                        StudentEmail =
                            p.Student != null
                                ? p.Student.StudentEmail
                                : "Unknown",

                        ResidenceLocation =
                            p.Student != null
                                ? p.Student.ResidenceLocation
                                : "Unknown",

                        p.Latitude,
                        p.Longitude,
                        p.TriggerMethod,
                        p.AlertStatus,
                        p.CreatedAt
                    })
                    .ToListAsync();

            return Ok(panicAlerts);
        }

        [Authorize(Roles = "Officer,Admin")]
        [HttpPatch("{id}/status")]
        public async Task<IActionResult>
            UpdatePanicAlertStatus(
                int id,
                UpdatePanicAlertStatusDto dto)
        {
            if (string.IsNullOrWhiteSpace(
                dto.AlertStatus))
            {
                return BadRequest(
                    "Alert status is required."
                );
            }

            var allowedStatuses =
                new[]
                {
                    "NEW",
                    "RECEIVED",
                    "IN PROGRESS",
                    "RESOLVED",
                    "CANCELLED"
                };

            var status =
                dto.AlertStatus
                    .Trim()
                    .ToUpper();

            if (!allowedStatuses.Contains(
                status))
            {
                return BadRequest(
                    "Invalid alert status."
                );
            }

            var panicAlert =
                await _context.PanicAlerts
                    .FirstOrDefaultAsync(
                        p =>
                            p.PanicAlertId ==
                            id
                    );

            if (panicAlert == null)
            {
                return NotFound(
                    "Panic alert not found."
                );
            }

            panicAlert.AlertStatus =
                status;

            await _context.SaveChangesAsync();

            await _hubContext.Clients.All
                .SendAsync(
                    "PanicAlertStatusUpdated",
                    new
                    {
                        panicAlertId =
                            panicAlert.PanicAlertId,

                        alertStatus =
                            panicAlert.AlertStatus
                    }
                );

            return Ok(new
            {
                message =
                    "Panic alert status updated successfully.",

                panicAlertId =
                    panicAlert.PanicAlertId,

                status =
                    panicAlert.AlertStatus
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Officer,Admin")]
        public async Task<IActionResult>
            DeletePanicAlert(int id)
        {
            var panicAlert =
                await _context.PanicAlerts
                    .FindAsync(id);

            if (panicAlert == null)
            {
                return NotFound(
                    "Panic alert not found."
                );
            }

            if (
                panicAlert.AlertStatus !=
                "CANCELLED"
            )
            {
                return BadRequest(
                    "Only cancelled panic alerts can be removed."
                );
            }

            _context.PanicAlerts.Remove(
                panicAlert
            );

            await _context.SaveChangesAsync();

            await _hubContext.Clients.All
                .SendAsync(
                    "PanicAlertDeleted",
                    new
                    {
                        panicAlertId = id
                    }
                );

            return Ok(new
            {
                message = "Panic alert removed successfully."
            });
        }
    }
}