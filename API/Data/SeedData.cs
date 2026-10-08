using API.Helpers;
using API.Models;
using Microsoft.EntityFrameworkCore;

namespace API.Data
{
    public static class SeedData
    {
        public static async Task SeedAsync(
            IServiceProvider serviceProvider)
        {
            using var scope =
                serviceProvider.CreateScope();

            var context =
                scope.ServiceProvider
                    .GetRequiredService<AppDbContext>();

            var configuration =
                scope.ServiceProvider
                    .GetRequiredService<IConfiguration>();

            if (!await context.Hotspots.AnyAsync())
            {
                context.Hotspots.AddRange(
                    new Hotspot
                    {
                        Title = "Main Gate Area",
                        Description =
                            "High-risk area near the main campus entrance.",
                        Latitude = -29.1211m,
                        Longitude = 26.2140m,
                        RiskLevel = "High",
                        IsActive = true,
                        CreatedAt = DateTime.UtcNow
                    },
                    new Hotspot
                    {
                        Title = "Library Walkway",
                        Description =
                            "Medium-risk area near student walkway.",
                        Latitude = -29.1187m,
                        Longitude = 26.2156m,
                        RiskLevel = "Medium",
                        IsActive = true,
                        CreatedAt = DateTime.UtcNow
                    },
                    new Hotspot
                    {
                        Title = "Residence Parking Area",
                        Description =
                            "Low-risk area near residence parking.",
                        Latitude = -29.1230m,
                        Longitude = 26.2172m,
                        RiskLevel = "Low",
                        IsActive = true,
                        CreatedAt = DateTime.UtcNow
                    }
                );

                await context.SaveChangesAsync();
            }

            var adminEmail =
                configuration["SeedAdmin:Email"];

            var adminPassword =
                configuration["SeedAdmin:Password"];

            if (string.IsNullOrWhiteSpace(adminEmail) ||
                string.IsNullOrWhiteSpace(adminPassword))
            {
                return;
            }

            var existingAdmin =
                await context.SecurityOfficers
                    .FirstOrDefaultAsync(
                        officer =>
                            officer.Email == adminEmail
                    );

            if (existingAdmin != null)
            {
                return;
            }

            var admin = new SecurityOfficer
            {
                FullName = "System Administrator",
                Email = adminEmail,
                PasswordHash =
                    PasswordHelper.HashPassword(
                        adminPassword
                    ),
                Role = "Admin",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            context.SecurityOfficers.Add(admin);

            await context.SaveChangesAsync();
        }
    }
}