using API.Models;
using Microsoft.EntityFrameworkCore;

namespace API.Data
{
    public class KcaaDbContext : DbContext
    {
        public KcaaDbContext(DbContextOptions<KcaaDbContext> options)
            : base(options)
        {
        }

        public DbSet<Student> Students { get; set; }
    }
}