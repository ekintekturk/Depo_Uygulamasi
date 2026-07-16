using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using DataAccess.Abstract;
using Business.Abstract;


namespace Bakanlik.API.Controllers
{
    // Bu iki etiket eksikti: endpoint /api/StockMovements/... yerine kok dizinde /getall olarak aciliyordu
    [Route("api/[controller]")]
    [ApiController]
    public class StockMovementsController : ControllerBase
    {
        private readonly IStockMovementService _stockMovementService;

        public StockMovementsController(IStockMovementService stockMovementService)
        {
            _stockMovementService = stockMovementService;
        }

        [HttpGet("getall")]
        [Authorize(Roles = "Admin,Supervisor")] //logları admin ve amirler görebilir
        public IActionResult GetAll()
        {
            var result = _stockMovementService.GetAll();
            if (result.Success)
            {
                return Ok(result);
            }
            return BadRequest(result);
        }
    }
}
