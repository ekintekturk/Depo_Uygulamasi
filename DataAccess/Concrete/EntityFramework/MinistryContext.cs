using Entities.Concrete;
using Microsoft.EntityFrameworkCore;

namespace DataAccess.Concrete.EntityFramework
{
    public class MinistryContext : DbContext
    {
        // 1. KAPI: Program.cs (WebAPI) buradan girer. (Dependency Injection)
        public MinistryContext(DbContextOptions<MinistryContext> options) : base(options)
        {
        }

        // 2. KAPI: EfEntityRepositoryBase (Eski Yapı) buradan girer.
        // Hata veren "new()" kuralını bu satır çözer.
        public MinistryContext()
        {
        }

        // Tablolar
        public DbSet<Product> Products { get; set; }
        public DbSet<AppUser> AppUsers { get; set; }
        public DbSet<StockRequest> StockRequests { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<StockMovement> StockMovements { get; set; }
        public DbSet<Assignment> Assignments { get; set; }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            // EĞER boş kapıdan girildiyse (Program.cs ayarları yoksa)
            // Mecburen ayarı burada yapıyoruz.
            if (!optionsBuilder.IsConfigured)
            {
                // Once ortam degiskenine bak (canli sunucu / Docker),
                // yoksa lokal gelistirme baglantisina dus.
                var connectionString =
                    Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
                    ?? "Host=localhost;Port=5432;Database=MinistryWMS_Db;Username=postgres;Password=1234";

                optionsBuilder.UseNpgsql(connectionString);
            }
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<AppUser>()
                .HasOne(u => u.Supervisor)
                .WithMany()
                .HasForeignKey(u => u.SupervisorId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}