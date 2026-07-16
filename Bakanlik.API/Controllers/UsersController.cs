using Business.Abstract;
using Entities.DTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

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
    }
}
