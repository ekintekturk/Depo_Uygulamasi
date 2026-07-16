using Microsoft.AspNetCore.Authorization; // <-- BUNU EKLE
using Business.Abstract;
using Entities.Concrete;
using Entities.DTO;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BakanlikAPI.Controllers
{
    [Route("api/[controller]")] // Adresimiz: api/products
    [ApiController]
    [Authorize]
    public class ProductsController : ControllerBase
    {
        // Manager'ı buraya çağırıyoruz (Yine Constructor Injection!)
        private readonly IProductService _productService;

        public ProductsController(IProductService productService)
        {
            _productService = productService;
        }

        // GET: api/products
        [HttpGet("getall")]
        [Authorize(Roles ="Admin,User,Supervisor")]//Virgülle ayırarak çoklu rol
        public IActionResult GetAll()
        {
            var result = _productService.GetAll();
            if (result.Success) 
            {
                return Ok(result);
            }

            return BadRequest(result);
        }

        // POST: api/products/add
        [HttpPost("add")]
        [Authorize(Roles ="Admin,Supervisor")]
        public IActionResult Add(Product product)
        {
            var result = _productService.Add(product);
            if (result.Success)
            {
                return Ok(result); // React: result.message -> "Ürün başarıyla eklendi."
            }
            return BadRequest(result);// React: result.message -> "Ürün ismi en az 2 karakter olmalıdır."
        }

        // POST: api/products/update (mevcut urunun bilgilerini gunceller)
        [HttpPost("update")]
        [Authorize(Roles = "Admin")]
        public IActionResult Update(Product product)
        {
            var result = _productService.Update(product);
            if (result.Success)
            {
                return Ok(result);
            }
            return BadRequest(result);
        }

        // POST: api/products/addstock — depoya mal kabul (stok girisi)
        // Duzenlemeden farki: stok degistirilmez, uzerine eklenir ve TIF'e islenir.
        [HttpPost("addstock")]
        [Authorize(Roles = "Admin")]
        public IActionResult AddStock(StokGirisDto dto)
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(idClaim, out var userId))
            {
                return Unauthorized("Oturum bilgisi çözülemedi.");
            }

            var result = _productService.AddStock(dto, userId);
            if (result.Success)
            {
                return Ok(result);
            }
            return BadRequest(result);
        }

        [HttpPost("delete")]
        [Authorize(Roles = "Admin")]
        public IActionResult Delete(int id)
        {
            
                // silinecek ürünü buluyoruz
                var productToDeleteResult = _productService.GetById(id);
                if (!productToDeleteResult.Success)
                {
                    return BadRequest(productToDeleteResult.Message);
                }

                // bulduysak sileceğiz
                var result = _productService.Delete(productToDeleteResult.Data);
                if (result.Success) 
                {
                    return Ok(result);
                
                }
                return BadRequest(result);
            
        }
    }
}