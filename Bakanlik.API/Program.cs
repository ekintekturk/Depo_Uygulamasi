using Bakanlik.API.Extentions.WebAPI.Extensions;
using Business.Abstract;
using Business.Concrete;
using DataAccess.Abstract;
using DataAccess.Concrete.EntityFramework;
using Microsoft.EntityFrameworkCore; // <-- BU EKLENDİ (UseNpgsql için şart)
using Microsoft.OpenApi.Models;

namespace Bakanlik.API
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // 1. CORS Ayarları
            builder.Services.AddCors(options =>
            {
                options.AddPolicy("AllowAll",
                    builder => builder
                        .AllowAnyOrigin()
                        .AllowAnyMethod()
                        .AllowAnyHeader());
            });

            // 2. JWT Ayarları
            builder.Services.AddCustomJwtAuth(builder.Configuration);

            // 3. Swagger
            builder.Services.AddCustomSwagger();

            // 4. Controllerlar
            builder.Services.AddControllers();
            builder.Services.AddEndpointsApiExplorer();

            
            // Veritabanı motorunu (PostgreSQL) ve Adresini belirtiyoruz.
            // ---------------------------------------------------------
            builder.Services.AddDbContext<MinistryContext>(options =>
                options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

            // Auth Servisleri
            builder.Services.AddScoped<IAuthService, AuthManager>();

            // Ürün Servisleri
            builder.Services.AddScoped<IProductService, ProductManager>();
            builder.Services.AddScoped<IProductDal, EfProductDal>();

            // Personel Servisleri
            builder.Services.AddScoped<IAppUserService, AppUserManager>();
            builder.Services.AddScoped<IAppUserDal, EfAppUserDal>();

            // Talep Servisleri
            builder.Services.AddScoped<IStockRequestService, StockRequestManager>();
            builder.Services.AddScoped<IStockRequestDal, EfStockRequestDal>();

            builder.Services.AddScoped<IStockMovementService, StockMovementManager>();
            builder.Services.AddScoped<IStockMovementDal, EfStockMovementDal>();

            builder.Services.AddScoped<ICategoryDal, EfCategoryDal>();

            builder.Services.AddScoped<IAssignmentService, AssignmentManager>();
            builder.Services.AddScoped<IAssignmentDal, EfAssignmentDal>();

            var app = builder.Build();

            // Uygulama açılırken bekleyen migration'ları otomatik uygular (canlı sunucuda tabloları kendisi kurar)
            using (var scope = app.Services.CreateScope())
            {
                var dbContext = scope.ServiceProvider.GetRequiredService<MinistryContext>();
                dbContext.Database.Migrate();
            }

            // --- PIPELINE ---

            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            app.UseHttpsRedirection();
            app.UseCors("AllowAll");

            app.UseAuthentication(); // Kimlik Kontrolü
            app.UseAuthorization();  // Yetki Kontrolü

            app.MapControllers();

            app.Run();
        }
    }
}