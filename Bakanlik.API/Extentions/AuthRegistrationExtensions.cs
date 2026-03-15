namespace Bakanlik.API.Extentions
{
    using Microsoft.AspNetCore.Authentication.JwtBearer;
    using Microsoft.IdentityModel.Tokens;
    using System.Text;

    namespace WebAPI.Extensions
    {
        // 1. Sınıf mutlaka 'static' olmalı
        public static class AuthRegistrationExtensions
        {
            // 2. Metot da 'static' olmalı ve 'this IServiceCollection' almalı
            public static IServiceCollection AddCustomJwtAuth(this IServiceCollection services, IConfiguration configuration)
            {
                // extension olarak buraya taşıdım program cs te kalabalık yapmasın diye 
                var tokenOptions = configuration.GetSection("TokenOptions");

                services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                    .AddJwtBearer(options =>
                    {
                        options.TokenValidationParameters = new TokenValidationParameters
                        {
                            ValidateIssuer = true,
                            ValidateAudience = true,
                            ValidateLifetime = true,
                            ValidIssuer = tokenOptions["Issuer"],
                            ValidAudience = tokenOptions["Audience"],
                            ValidateIssuerSigningKey = true,
                            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(tokenOptions["SecurityKey"]))
                        };
                    });

                return services;
            }
        }
    }
}
