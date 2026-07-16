using Business.Abstract;
using Entities.DTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Bakanlik.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly IAppUserService _appUserService;

        public UsersController(IAppUserService appUserService)
        {
            _appUserService = appUserService;
        }

        // Personel listesi (isim eslemeleri icin Amir de gorebilir)
        [HttpGet("getall")]
        [Authorize(Roles = "Admin,Supervisor")]
        public IActionResult GetAll()
        {
            var result = _appUserService.GetAllPersonnel();
            if (result.Success) return Ok(result);
            return BadRequest(result);
        }

        // Yeni personel olusturma: sadece Admin
        [HttpPost("add")]
        [Authorize(Roles = "Admin")]
        public IActionResult Add(PersonnelForCreateDto dto)
        {
            var result = _appUserService.AddPersonnel(dto);
            if (result.Success) return Ok(result);
            return BadRequest(result);
        }

        // Sifre sifirlama (unutulan sifre icin yeni gecici sifre): sadece Admin
        [HttpPost("resetpassword")]
        [Authorize(Roles = "Admin")]
        public IActionResult ResetPassword(ResetPasswordDto dto)
        {
            var result = _appUserService.ResetPassword(dto);
            if (result.Success) return Ok(result);
            return BadRequest(result);
        }

        // Personel duzenleme (ad, rol, amir, aktif/pasif): sadece Admin
        [HttpPost("update")]
        [Authorize(Roles = "Admin")]
        public IActionResult Update(PersonnelForUpdateDto dto)
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(idClaim, out var requesterId))
            {
                return Unauthorized("Oturum bilgisi çözülemedi.");
            }

            var result = _appUserService.UpdatePersonnel(dto, requesterId);
            if (result.Success) return Ok(result);
            return BadRequest(result);
        }
    }
}
