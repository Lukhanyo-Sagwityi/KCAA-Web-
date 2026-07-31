using API.Helpers;
using API.Models;
using Microsoft.EntityFrameworkCore;

namespace API.Data
{
    public static class SeedData
    {
        public static async Task SeedAsync(IServiceProvider serviceProvider)
        {
            using var scope = serviceProvider.CreateScope();

            var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            await context.Database.MigrateAsync();

            if (!await context.Hotspots.AnyAsync())
            {
                context.Hotspots.AddRange(
                    new Hotspot
                    {
                        Title = "Main Gate Area",
                        Description = "High-risk area near the main campus entrance.",
                        Latitude = -29.1211m,
                        Longitude = 26.2140m,
                        RiskLevel = "High",
                        IsActive = true,
                        CreatedAt = DateTime.UtcNow
                    },
                    new Hotspot
                    {
                        Title = "Library Walkway",
                        Description = "Medium-risk area near student walkway.",
                        Latitude = -29.1187m,
                        Longitude = 26.2156m,
                        RiskLevel = "Medium",
                        IsActive = true,
                        CreatedAt = DateTime.UtcNow
                    },
                    new Hotspot
                    {
                        Title = "Residence Parking Area",
                        Description = "Low-risk area near residence parking.",
                        Latitude = -29.1230m,
                        Longitude = 26.2172m,
                        RiskLevel = "Low",
                        IsActive = true,
                        CreatedAt = DateTime.UtcNow
                    }
                );

                await context.SaveChangesAsync();
            }

          var defaultAdmin = await context.SecurityOfficers
    .FirstOrDefaultAsync(o => o.Email == "admin@kcaa.co.za");

if (defaultAdmin == null)
{
    var admin = new SecurityOfficer
    {
        FullName = "System Administrator",
        Email = "admin@kcaa.co.za",
        PasswordHash = PasswordHelper.HashPassword("Admin@123"),
        Role = "Admin",
        IsActive = true,
        CreatedAt = DateTime.UtcNow
    };

    context.SecurityOfficers.Add(admin);
}
else
{
    defaultAdmin.FullName = "System Administrator";
    defaultAdmin.PasswordHash = PasswordHelper.HashPassword("Admin@123");
    defaultAdmin.Role = "Admin";
    defaultAdmin.IsActive = true;
}

await context.SaveChangesAsync();
        }
    }
}