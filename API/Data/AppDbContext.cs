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
        public DbSet<DigitalReport> DigitalReports { get; set; }
        public DbSet<InvestigationNote> InvestigationNotes { get; set; }
        public DbSet<StudentNotification> StudentNotifications { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<DigitalReport>()
                .HasIndex(report => report.CaseNumber)
                .IsUnique();

            modelBuilder.Entity<PanicAlert>()
                .Property(alert => alert.Latitude)
                .HasPrecision(9, 6);

            modelBuilder.Entity<PanicAlert>()
                .Property(alert => alert.Longitude)
                .HasPrecision(9, 6);

            modelBuilder.Entity<Hotspot>()
                .Property(hotspot => hotspot.Latitude)
                .HasPrecision(9, 6);

            modelBuilder.Entity<Hotspot>()
                .Property(hotspot => hotspot.Longitude)
                .HasPrecision(9, 6);
        }
    }
}