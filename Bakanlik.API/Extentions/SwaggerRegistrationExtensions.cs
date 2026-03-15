namespace Bakanlik.API.Extentions
{
    using Microsoft.Extensions.DependencyInjection;
    using Microsoft.OpenApi.Models;

    namespace WebAPI.Extensions
    {
        public static class SwaggerRegistrationExtensions
        {
            public static IServiceCollection AddCustomSwagger(this IServiceCollection services)
            {
                services.AddSwaggerGen(opt =>
                {
                    opt.SwaggerDoc("v1", new OpenApiInfo { Title = "Bakanlık API", Version = "v1" });

                    // Kilit (Authorize) Butonu Ayarı
                    opt.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
                    {
                        In = ParameterLocation.Header,
                        Description = "Lütfen token'ı 'Bearer [boşluk] token' formatında giriniz.\r\n\r\nÖrnek: \"Bearer eyJhbGciOiJIUzI1NiIsIn...\"",
                        Name = "Authorization",
                        Type = SecuritySchemeType.ApiKey,
                        Scheme = "Bearer"
                    });

                    opt.AddSecurityRequirement(new OpenApiSecurityRequirement
                {
                    {
                        new OpenApiSecurityScheme
                        {
                            Reference = new OpenApiReference
                            {
                                Type = ReferenceType.SecurityScheme,
                                Id = "Bearer"
                            },
                            Scheme = "oauth2",
                            Name = "Bearer",
                            In = ParameterLocation.Header
                        },
                        new List<string>()
                    }
                });
                });

                return services;
            }
        }
    }
}
