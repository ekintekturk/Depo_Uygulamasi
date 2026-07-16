namespace Entities.DTO
{
    // Admin'in talep sureci olmadan dogrudan zimmet vermesi icin:
    // "Bu demirbasi su personele zimmetle" bilgisi.
    public class ZimmetForCreateDto
    {
        public int ProductId { get; set; }
        public int UserId { get; set; }
    }
}
