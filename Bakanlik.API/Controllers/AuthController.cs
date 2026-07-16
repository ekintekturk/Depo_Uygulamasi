namespace Bakanlik.API.Controllers
{

    using Entities.DTO;

    using Microsoft.AspNetCore.Authorization;
    using Microsoft.AspNetCore.Mvc;
    using System.Security.Claims;

    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        public IActionResult Login(LoginDto loginDto)
        {
            var token = _authService.Login(loginDto);
            if (token != null)
            {
                return Ok(token);
            }
            return Unauthorized("Hatalı giriş!");
        }

        // GUVENLIK: Personel hesabini sadece Admin acabilir.
        // (Eskiden herkese acikti - internetteki herhangi biri kayit olabiliyordu!)
        [HttpPost("register")]
        [Authorize(Roles = "Admin")]
        public IActionResult Register(UserForRegisterDto userForRegisterDto)
        {
            var token = _authService.Register(userForRegisterDto);
            if (token != null)
            {
                return Ok(token);
            }
            return BadRequest("Kayıt olunamadı.");
        }

        // Giris yapmis herkes KENDI sifresini degistirebilir
        [HttpPost("changepassword")]
        [Authorize]
        public IActionResult ChangePassword(ChangePasswordDto dto)
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(idClaim, out var userId))
            {
                return Unauthorized("Oturum bilgisi çözülemedi.");
            }

            var result = _authService.ChangePassword(userId, dto);
            if (result.Success) return Ok(result);
            return BadRequest(result);
        }
    }
}