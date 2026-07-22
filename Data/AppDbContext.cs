using API.Models;
using Microsoft.EntityFrameworkCore;

namespace API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Student> Students { get; set; }
        public DbSet<PanicAlert> PanicAlerts { get; set; }
        public DbSet<Hotspot> Hotspots { get; set; }
        public DbSet<SecurityOfficer> SecurityOfficers { get; set; }
    }
}