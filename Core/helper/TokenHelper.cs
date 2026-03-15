using Microsoft.Extensions.Configuration; 
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Entities.Concrete;

namespace Core.helper // Klasör ismine uyumlu namespace
{
    public class TokenHelper
    {
        private readonly IConfiguration _configuration;

        public TokenHelper(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public AccessToken CreateToken(AppUser user)
        {
            var tokenOptions = _configuration.GetSection("TokenOptions");

            // GetValue çalışması için en üstteki 'using Microsoft.Extensions.Configuration;' şarttır.
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(tokenOptions["SecurityKey"]));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha512Signature);

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, user.FullName),
                // Eğer user.Role "Admin" ise, token'ın içine de "Admin" yazarız.
                new Claim(ClaimTypes.Role, user.Role ?? "User")
            };

            // AccessTokenExpiration değerini appsettings.json'dan okuyoruz
            var expirationMinutes = tokenOptions.GetValue<double>("AccessTokenExpiration");
            var expiration = DateTime.Now.AddMinutes(expirationMinutes);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = expiration,
                SigningCredentials = credentials,
                Issuer = tokenOptions["Issuer"],
                Audience = tokenOptions["Audience"]
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);

            return new AccessToken
            {
                Token = tokenHandler.WriteToken(token),
                Expiration = expiration
            };
        }
    }
}