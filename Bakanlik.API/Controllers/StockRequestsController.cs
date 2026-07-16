using Business.Abstract;
using Entities.Concrete;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
namespace Bakanlik.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StockRequestsController : ControllerBase
    {
        private readonly IStockRequestService _stockRequestService;

        //Dependency Injection ile Servisimizi içeri alıyoruz
        public StockRequestsController(IStockRequestService stockRequestService)
        {
            _stockRequestService = stockRequestService;
        }


        [HttpPost("add")]
        [Authorize(Roles = "User,Admin,Supervisor")]//herkes talep oluşturabilir
        public IActionResult Add([FromBody] StockRequest request)
        {
            // token ın içinden giriş yapan kişinin idsini buluyoruz
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if(userIdClaim == null)
            {
                return Unauthorized("Kimlik doğrulanamadı,geçersiz bilet.");
            }
            // string id yi inte ceviriyoruz
            int userId = int.Parse(userIdClaim.Value);

            var result = _stockRequestService.Add(request,userId);
            if (result.Success)
            {
                return Ok(result); // http 200
            }
            return BadRequest(result); // http 400 iş kuralı hatası mesela yetersiz stok
        }

        [HttpGet("getall")]
        [Authorize(Roles = "Admin,Supervisor")] //Tüm talepleri sadece yetkililer görebilir
        public IActionResult GetAll()
        {
            var result = _stockRequestService.GetAll();
            if (result.Success) { return Ok(result); }
            return BadRequest(result);
        }
        // "Taleplerim": giris yapan HERKES kendi taleplerinin akibetini gorebilir
        [HttpGet("getmyrequests")]
        [Authorize]
        public IActionResult GetMyRequests()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized("Kimlik doğrulanamadı, geçersiz bilet.");
            }

            var result = _stockRequestService.GetByRequester(int.Parse(userIdClaim.Value));
            if (result.Success) { return Ok(result); }
            return BadRequest(result);
        }

        // Talep sahibinin bekleyen talebini geri cekmesi (herkes SADECE kendininkini)
        [HttpPost("cancel")]
        [Authorize]
        public IActionResult Cancel(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized("Kimlik doğrulanamadı, geçersiz bilet.");
            }

            var result = _stockRequestService.Cancel(id, int.Parse(userIdClaim.Value));
            if (result.Success) { return Ok(result); }
            return BadRequest(result);
        }

        [HttpGet("getbysupervisor")]
        [Authorize(Roles = "Admin,Supervisor")]
        public IActionResult GetBySupervisor(int supervisorId)
        {
            var result = _stockRequestService.GetBySupervisor(supervisorId);
            if (result.Success) { return Ok(result); }
            return BadRequest(result);
        }

        [HttpPost("approve")]
        [Authorize(Roles = "Admin")] // Depodan ürün çıkışını sadece Admin yapabilir
        public IActionResult Approve(int id)
        {
            var result = _stockRequestService.Approve(id);
            if (result.Success) { return Ok(result); }
            return BadRequest(result);
        }
        [HttpPost("reject")]
        // DÜZELTME: Reddetme yetkisini Amir'e (Supervisor) de vermelisin!
        [Authorize(Roles = "Admin,Supervisor")]
        public IActionResult Reject(int id, string reason)
        {
            var result = _stockRequestService.Reject(id, reason);
            if (result.Success) { return Ok(result); }
            return BadRequest(result);
        }

        [HttpPost("forward")]
        [Authorize(Roles = "Supervisor,Admin")] //Amirlerin yetkisi
        public IActionResult ForwardToAdmin(int id)
        {
            var result = _stockRequestService.ForwardToAdmin(id);
            if (result.Success) { return Ok(result); }
            ;
            return BadRequest(result);

        }

    }
}
