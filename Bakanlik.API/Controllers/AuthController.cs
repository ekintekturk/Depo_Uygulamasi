namespace Bakanlik.API.Controllers
{

    using Entities.DTO;

    using Microsoft.AspNetCore.Mvc;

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

        [HttpPost("register")]
        public IActionResult Register(UserForRegisterDto userForRegisterDto)
        {
            var token = _authService.Register(userForRegisterDto);
            if (token != null)
            {
                return Ok(token);
            }
            return BadRequest("Kayıt olunamadı.");
        }
    }
}