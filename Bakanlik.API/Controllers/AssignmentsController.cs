using Business.Abstract;
using Entities.DTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Security.Claims;

namespace Bakanlik.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AssignmentsController : ControllerBase
    {
        private readonly IAssignmentService _assignmentService;
        public AssignmentsController(IAssignmentService assignmentService)
        {
            _assignmentService = assignmentService;
        }

        [HttpGet("getall")]
        [Authorize(Roles = "Admin,Supervisor")]
        public IActionResult GetAll()
        {
            var result = _assignmentService.GetAll();
            if (result.Success)
            {
                return Ok(result);
            }
            return BadRequest(result);
        }

        [HttpGet("getmyassignments")]
        public IActionResult GetMyAssignments()
        {
            // 1. İHTİMAL: Farklı isimlerle kaydetmiş olabiliriz, hepsini ara
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("id") ?? User.FindFirst("UserId");

            // EĞER HALA BULAMADIYSA, İÇİNDE NE VARSA KONSOLA YAZDIR Kİ GÖRELİM
            if (userIdClaim == null)
            {
                Console.WriteLine("--- DİKKAT: TOKEN İÇİNDEKİ CLAIMLER ---");
                foreach (var claim in User.Claims)
                {
                    Console.WriteLine($"Tip: {claim.Type} | Değer: {claim.Value}");
                }
                Console.WriteLine("---------------------------------------");

                return Unauthorized("Backend Hatası: Kullanıcı ID'si Token'da bulunamadı. C# Konsoluna bak!");
            }

            int userId = int.Parse(userIdClaim.Value);

            var result = _assignmentService.GetActiveAssignmentsByUser(userId);

            if (result.Success)
            {
                return Ok(result);
            }
            return BadRequest(result);
        }
        // Admin'in talep sureci olmadan dogrudan zimmet vermesi
        [HttpPost("add")]
        [Authorize(Roles = "Admin")]
        public IActionResult Add(ZimmetForCreateDto dto)
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(idClaim, out var adminId))
            {
                return Unauthorized("Oturum bilgisi çözülemedi.");
            }

            var result = _assignmentService.AssignDirect(dto, adminId);
            if (result.Success)
            {
                return Ok(result);
            }
            return BadRequest(result);
        }

        [HttpPost("return")]
        public IActionResult ReturnAssignment([FromQuery] int assignmentId)
        {
            var result =_assignmentService.ReturnAssignment(assignmentId);
            if (result.Success)
            {
                return Ok(result);
            }
            return BadRequest(result);
        }
    }
}