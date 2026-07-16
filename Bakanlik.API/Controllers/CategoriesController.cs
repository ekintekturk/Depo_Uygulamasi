using Business.Abstract;
using Entities.Concrete;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Bakanlik.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CategoriesController : ControllerBase
    {
        private readonly ICategoryService _categoryService;

        public CategoriesController(ICategoryService categoryService)
        {
            _categoryService = categoryService;
        }

        [HttpGet("getall")]
        [Authorize(Roles = "Admin,User,Supervisor")]
        public IActionResult GetAll()
        {
            var result = _categoryService.GetAll();
            if (result.Success) return Ok(result);
            return BadRequest(result);
        }

        [HttpPost("add")]
        [Authorize(Roles = "Admin")]
        public IActionResult Add(Category category)
        {
            var result = _categoryService.Add(category);
            if (result.Success) return Ok(result);
            return BadRequest(result);
        }

        [HttpPost("update")]
        [Authorize(Roles = "Admin")]
        public IActionResult Update(Category category)
        {
            var result = _categoryService.Update(category);
            if (result.Success) return Ok(result);
            return BadRequest(result);
        }

        // Icinde urun olan kategori silinemez (servis katmani engeller)
        [HttpPost("delete")]
        [Authorize(Roles = "Admin")]
        public IActionResult Delete(int id)
        {
            var result = _categoryService.Delete(id);
            if (result.Success) return Ok(result);
            return BadRequest(result);
        }
    }
}
