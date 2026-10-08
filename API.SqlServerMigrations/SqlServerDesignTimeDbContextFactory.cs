using API.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace API.SqlServerMigrations
{
    public sealed class SqlServerDesignTimeDbContextFactory
        : IDesignTimeDbContextFactory<AppDbContext>
    {
        public AppDbContext CreateDbContext(string[] args)
        {
            var optionsBuilder =
                new DbContextOptionsBuilder<AppDbContext>();

            optionsBuilder.UseSqlServer(
                "Server=(localdb)\\MSSQLLocalDB;" +
                "Database=KCAA_DesignTime;" +
                "Trusted_Connection=True;" +
                "TrustServerCertificate=True;",
                sqlServerOptions =>
                {
                    sqlServerOptions.MigrationsAssembly(
                        typeof(SqlServerDesignTimeDbContextFactory)
                            .Assembly
                            .FullName
                    );
                }
            );

            return new AppDbContext(
                optionsBuilder.Options
            );
        }
    }
}