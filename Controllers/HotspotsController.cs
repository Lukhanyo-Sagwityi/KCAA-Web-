using API.Data;
using API.DTOs;
using API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HotspotsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public HotspotsController(AppDbContext context)
        {
            _context = context;
        }
       [Authorize(Roles = "Officer,Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateHotspot(CreateHotspotDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Title) ||
                string.IsNullOrWhiteSpace(dto.Description) ||
                string.IsNullOrWhiteSpace(dto.RiskLevel))
            {
                return BadRequest("Title, description, and risk level are required.");
            }

            var riskLevel = dto.RiskLevel.Trim().ToUpper();

            if (riskLevel != "HIGH" && riskLevel != "MEDIUM" && riskLevel != "LOW")
            {
                return BadRequest("Risk level must be HIGH, MEDIUM, or LOW.");
            }

            var hotspot = new Hotspot
            {
                Title = dto.Title,
                Description = dto.Description,
                Latitude = dto.Latitude,
                Longitude = dto.Longitude,
                RiskLevel = riskLevel,
                IsActive = true
            };

            _context.Hotspots.Add(hotspot);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Hotspot created successfully.",
                hotspotId = hotspot.HotspotId,
                title = hotspot.Title,
                riskLevel = hotspot.RiskLevel
            });
        }
        [Authorize(Roles = "Officer,Admin")]
        [HttpGet]
        public async Task<IActionResult> GetHotspots()
        {
            var hotspots = await _context.Hotspots
                .OrderByDescending(h => h.CreatedAt)
                .ToListAsync();

            return Ok(hotspots);
        }
        [Authorize(Roles = "Officer,Admin")]
        [HttpGet("active")]
        public async Task<IActionResult> GetActiveHotspots()
        {
            var hotspots = await _context.Hotspots
                .Where(h => h.IsActive)
                .OrderByDescending(h => h.CreatedAt)
                .Select(h => new
                {
                    h.HotspotId,
                    h.Title,
                    h.Description,
                    h.Latitude,
                    h.Longitude,
                    h.RiskLevel
                })
                .ToListAsync();

            return Ok(hotspots);
        }
        [Authorize(Roles = "Officer,Admin")]
        [HttpPatch("{id}/status")]
public async Task<IActionResult> UpdateHotspotStatus(int id, UpdateHotspotStatusDto dto)
{
    var hotspot = await _context.Hotspots
        .FirstOrDefaultAsync(h => h.HotspotId == id);

    if (hotspot == null)
    {
        return NotFound("Hotspot not found.");
    }

    hotspot.IsActive = dto.IsActive;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = dto.IsActive
            ? "Hotspot activated successfully."
            : "Hotspot deactivated successfully.",
        hotspotId = hotspot.HotspotId,
        title = hotspot.Title,
        isActive = hotspot.IsActive
    });
}
    }
}