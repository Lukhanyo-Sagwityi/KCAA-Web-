using API.Data;
using API.DTOs;
using API.Models;
using API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DigitalReportsController : ControllerBase
    {
        private readonly AppDbContext _context;

        private readonly AzureBlobStorageService
            _blobStorageService;

        public DigitalReportsController(
            AppDbContext context,
            AzureBlobStorageService blobStorageService)
        {
            _context = context;
            _blobStorageService = blobStorageService;
        }

        [AllowAnonymous]
        [HttpPost]
        public async Task<IActionResult> CreateDigitalReport(
            [FromForm] CreateDigitalReportDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.ReporterFullName) ||
                string.IsNullOrWhiteSpace(dto.ReporterEmail) ||
                string.IsNullOrWhiteSpace(dto.IncidentType) ||
                string.IsNullOrWhiteSpace(dto.Title) ||
                string.IsNullOrWhiteSpace(dto.Description) ||
                string.IsNullOrWhiteSpace(dto.IncidentLocation))
            {
                return BadRequest(
                    "Reporter name, email, incident type, title, description, and location are required."
                );
            }

            string? evidenceBlobName = null;

            if (dto.EvidenceFile != null &&
                dto.EvidenceFile.Length > 0)
            {
                var allowedExtensions = new[]
                {
                    ".jpg",
                    ".jpeg",
                    ".png",
                    ".mp4",
                    ".mov",
                    ".pdf"
                };

                var extension = Path
                    .GetExtension(dto.EvidenceFile.FileName)
                    .ToLowerInvariant();

                if (!allowedExtensions.Contains(extension))
                {
                    return BadRequest(
                        "Invalid evidence file type. Allowed types are JPG, PNG, MP4, MOV, or PDF."
                    );
                }

                evidenceBlobName =
                    await _blobStorageService
                        .UploadEvidenceAsync(
                            dto.EvidenceFile
                        );
            }

            var report = new DigitalReport
            {
                CaseNumber =
                    await GenerateCaseNumberAsync(),

                ReporterFullName =
                    dto.ReporterFullName.Trim(),

                ReporterEmail =
                    dto.ReporterEmail
                        .Trim()
                        .ToLowerInvariant(),

                ReporterPhone =
                    dto.ReporterPhone.Trim(),

                IncidentType =
                    dto.IncidentType.Trim(),

                Title =
                    dto.Title.Trim(),

                Description =
                    dto.Description.Trim(),

                IncidentLocation =
                    dto.IncidentLocation.Trim(),

                EvidenceFilePath =
                    evidenceBlobName,

                CaseStatus =
                    "SUBMITTED",

                CreatedAt =
                    DateTime.UtcNow
            };

            _context.DigitalReports.Add(report);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch
            {
                if (!string.IsNullOrWhiteSpace(
                    evidenceBlobName))
                {
                    await _blobStorageService
                        .DeleteEvidenceAsync(
                            evidenceBlobName
                        );
                }

                throw;
            }

            return Ok(new
            {
                message =
                    "Digital report submitted successfully.",

                report.DigitalReportId,
                report.CaseNumber,
                report.CaseStatus,
                report.CreatedAt
            });
        }

        [Authorize(Roles = "Officer,Admin")]
        [HttpGet]
        public async Task<IActionResult>
            GetDigitalReports()
        {
            var reports =
                await _context.DigitalReports
                    .Include(r =>
                        r.AssignedOfficer)
                    .OrderByDescending(r =>
                        r.CreatedAt)
                    .Select(r => new
                    {
                        r.DigitalReportId,
                        r.CaseNumber,
                        r.ReporterFullName,
                        r.ReporterEmail,
                        r.ReporterPhone,
                        r.IncidentType,
                        r.Title,
                        r.Description,
                        r.IncidentLocation,
                        r.EvidenceFilePath,
                        r.CaseStatus,
                        r.AssignedOfficerId,

                        AssignedOfficerName =
                            r.AssignedOfficer != null
                                ? r.AssignedOfficer.FullName
                                : null,

                        r.CreatedAt,
                        r.UpdatedAt
                    })
                    .ToListAsync();

            return Ok(reports);
        }

        [Authorize(Roles = "Officer,Admin")]
        [HttpGet("{id}")]
        public async Task<IActionResult>
            GetDigitalReportById(
                int id)
        {
            var report =
                await _context.DigitalReports
                    .Include(r =>
                        r.AssignedOfficer)
                    .Where(r =>
                        r.DigitalReportId == id)
                    .Select(r => new
                    {
                        r.DigitalReportId,
                        r.CaseNumber,
                        r.ReporterFullName,
                        r.ReporterEmail,
                        r.ReporterPhone,
                        r.IncidentType,
                        r.Title,
                        r.Description,
                        r.IncidentLocation,
                        r.EvidenceFilePath,
                        r.CaseStatus,
                        r.AssignedOfficerId,

                        AssignedOfficerName =
                            r.AssignedOfficer != null
                                ? r.AssignedOfficer.FullName
                                : null,

                        r.CreatedAt,
                        r.UpdatedAt
                    })
                    .FirstOrDefaultAsync();

            if (report == null)
            {
                return NotFound(
                    "Digital report not found."
                );
            }

            return Ok(report);
        }

        [Authorize(Roles = "Officer,Admin")]
        [HttpGet("{id}/evidence")]
        public async Task<IActionResult> GetEvidence(
            int id)
        {
            var report =
                await _context.DigitalReports
                    .AsNoTracking()
                    .FirstOrDefaultAsync(
                        r =>
                            r.DigitalReportId == id
                    );

            if (report == null)
            {
                return NotFound(
                    "Digital report not found."
                );
            }

            if (string.IsNullOrWhiteSpace(
                report.EvidenceFilePath))
            {
                return NotFound(
                    "No evidence was uploaded for this report."
                );
            }

            var blobName =
                Path.GetFileName(
                    report.EvidenceFilePath
                );

            if (string.IsNullOrWhiteSpace(
                blobName))
            {
                return NotFound(
                    "Evidence file was not found."
                );
            }

            var evidence =
                await _blobStorageService
                    .DownloadEvidenceAsync(
                        blobName
                    );

            if (evidence == null)
            {
                return NotFound(
                    "Evidence file was not found."
                );
            }

            var contentType =
                evidence.Details.ContentType;

            if (string.IsNullOrWhiteSpace(
                contentType))
            {
                contentType =
                    "application/octet-stream";
            }

            return File(
                evidence.Content,
                contentType,
                enableRangeProcessing: true
            );
        }

        [AllowAnonymous]
        [HttpGet("track/{caseNumber}")]
        public async Task<IActionResult>
            TrackDigitalReport(
                string caseNumber,
                [FromQuery] string email)
        {
            if (string.IsNullOrWhiteSpace(
                    caseNumber) ||
                string.IsNullOrWhiteSpace(
                    email))
            {
                return BadRequest(
                    "Case number and email are required."
                );
            }

            var report =
                await _context.DigitalReports
                    .Where(r =>
                        r.CaseNumber ==
                            caseNumber
                                .Trim()
                                .ToUpperInvariant() &&
                        r.ReporterEmail ==
                            email
                                .Trim()
                                .ToLowerInvariant())
                    .Select(r => new
                    {
                        r.CaseNumber,
                        r.Title,
                        r.IncidentType,
                        r.CaseStatus,
                        r.CreatedAt,
                        r.UpdatedAt
                    })
                    .FirstOrDefaultAsync();

            if (report == null)
            {
                return NotFound(
                    "No report found with the provided case number and email."
                );
            }

            return Ok(report);
        }

        [Authorize(Roles = "Officer,Admin")]
        [HttpPatch("{id}/status")]
        public async Task<IActionResult>
            UpdateDigitalReportStatus(
                int id,
                UpdateDigitalReportStatusDto dto)
        {
            if (string.IsNullOrWhiteSpace(
                dto.CaseStatus))
            {
                return BadRequest(
                    "Case status is required."
                );
            }

            var allowedStatuses = new[]
            {
                "SUBMITTED",
                "UNDER REVIEW",
                "ASSIGNED",
                "INVESTIGATING",
                "RESOLVED",
                "CLOSED"
            };

            var status =
                dto.CaseStatus
                    .Trim()
                    .ToUpperInvariant();

            if (!allowedStatuses.Contains(
                status))
            {
                return BadRequest(
                    "Invalid case status."
                );
            }

            var report =
                await _context.DigitalReports
                    .FindAsync(id);

            if (report == null)
            {
                return NotFound(
                    "Digital report not found."
                );
            }

            report.CaseStatus = status;

report.UpdatedAt =
    DateTime.UtcNow;

var student =
    await _context.Students
        .FirstOrDefaultAsync(s =>
            s.StudentEmail ==
            report.ReporterEmail
        );

if (student != null)
{
    var notification =
        new StudentNotification
        {
            StudentId =
                student.StudentId,

            Title =
                "KCAA Case Update",

            Message =
                $"Case {report.CaseNumber} status changed to {status}.",

            NotificationType =
                "CASE_STATUS",

            IsRead =
                false,

            CreatedAt =
                DateTime.UtcNow
        };

    _context.StudentNotifications.Add(
        notification
    );
}

await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    "Case status updated successfully.",

                report.DigitalReportId,
                report.CaseNumber,
                report.CaseStatus,
                report.UpdatedAt
            });
        }

        [Authorize(Roles = "Officer,Admin")]
        [HttpPatch("{id}/assign")]
        public async Task<IActionResult>
            AssignDigitalReport(
                int id,
                AssignDigitalReportDto dto)
        {
            var report =
                await _context.DigitalReports
                    .FindAsync(id);

            if (report == null)
            {
                return NotFound(
                    "Digital report not found."
                );
            }

            var officer =
                await _context.SecurityOfficers
                    .FirstOrDefaultAsync(o =>
                        o.SecurityOfficerId ==
                            dto.AssignedOfficerId &&
                        o.IsActive);

            if (officer == null)
            {
                return NotFound(
                    "Assigned officer was not found or is inactive."
                );
            }

           report.AssignedOfficerId =
    officer.SecurityOfficerId;

report.CaseStatus =
    "ASSIGNED";

report.UpdatedAt =
    DateTime.UtcNow;

var student =
    await _context.Students
        .FirstOrDefaultAsync(s =>
            s.StudentEmail ==
            report.ReporterEmail
        );

if (student != null)
{
    var notification =
        new StudentNotification
        {
            StudentId =
                student.StudentId,

            Title =
                "KCAA Case Assignment",

            Message =
                $"Security Officer {officer.FullName} has been assigned to case {report.CaseNumber}.",

            NotificationType =
                "CASE_ASSIGNED",

            IsRead =
                false,

            CreatedAt =
                DateTime.UtcNow
        };

    _context.StudentNotifications.Add(
        notification
    );
}

await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    "Case assigned successfully.",

                report.DigitalReportId,
                report.CaseNumber,

                assignedOfficerId =
                    officer.SecurityOfficerId,

                assignedOfficerName =
                    officer.FullName,

                report.CaseStatus,
                report.UpdatedAt
            });
        }

        [Authorize(Roles = "Officer,Admin")]
        [HttpPost("{id}/notes")]
        public async Task<IActionResult>
            AddInvestigationNote(
                int id,
                CreateInvestigationNoteDto dto)
        {
            if (string.IsNullOrWhiteSpace(
                dto.NoteText))
            {
                return BadRequest(
                    "Investigation note is required."
                );
            }

            var report =
                await _context.DigitalReports
                    .FindAsync(id);

            if (report == null)
            {
                return NotFound(
                    "Digital report not found."
                );
            }

            var officerIdClaim =
                User.FindFirstValue(
                    ClaimTypes.NameIdentifier
                );

            if (string.IsNullOrWhiteSpace(
                    officerIdClaim) ||
                !int.TryParse(
                    officerIdClaim,
                    out var officerId))
            {
                return Unauthorized(
                    "Invalid token."
                );
            }

            var officer =
                await _context.SecurityOfficers
                    .FirstOrDefaultAsync(o =>
                        o.SecurityOfficerId ==
                            officerId &&
                        o.IsActive);

            if (officer == null)
            {
                return Unauthorized(
                    "Security officer account was not found or is inactive."
                );
            }

            var note =
                new InvestigationNote
                {
                    DigitalReportId =
                        report.DigitalReportId,

                    SecurityOfficerId =
                        officer.SecurityOfficerId,

                    NoteText =
                        dto.NoteText.Trim(),

                    CreatedAt =
                        DateTime.UtcNow
                };

            _context.InvestigationNotes.Add(
                note
            );

            report.UpdatedAt =
                DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    "Investigation note added successfully.",

                note.InvestigationNoteId,
                note.DigitalReportId,

                officerName =
                    officer.FullName,

                note.NoteText,
                note.CreatedAt
            });
        }

        [Authorize(Roles = "Officer,Admin")]
        [HttpGet("{id}/notes")]
        public async Task<IActionResult>
            GetInvestigationNotes(
                int id)
        {
            var reportExists =
                await _context.DigitalReports
                    .AnyAsync(r =>
                        r.DigitalReportId == id);

            if (!reportExists)
            {
                return NotFound(
                    "Digital report not found."
                );
            }

            var notes =
                await _context.InvestigationNotes
                    .Include(n =>
                        n.SecurityOfficer)
                    .Where(n =>
                        n.DigitalReportId == id)
                    .OrderByDescending(n =>
                        n.CreatedAt)
                    .Select(n => new
                    {
                        n.InvestigationNoteId,
                        n.DigitalReportId,
                        n.NoteText,
                        n.CreatedAt,

                        officerId =
                            n.SecurityOfficerId,

                        officerName =
                            n.SecurityOfficer != null
                                ? n.SecurityOfficer.FullName
                                : "Unknown"
                    })
                    .ToListAsync();

            return Ok(notes);
        }

        private async Task<string>
            GenerateCaseNumberAsync()
        {
            var year =
                DateTime.UtcNow.Year;

            var countForYear =
                await _context.DigitalReports
                    .CountAsync(r =>
                        r.CreatedAt.Year == year);

            var nextNumber =
                countForYear + 1;

            return
                $"KCAA-{year}-{nextNumber:D6}";
        }
    }
}