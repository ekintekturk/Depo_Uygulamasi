namespace Entities.DTO
{
    // Admin'in sifresini unutan personele YENI gecici sifre belirlemesi.
    // ChangePassword'den farki: mevcut sifre istenmez (zaten unutuldu),
    // o yuzden yalnizca Admin yetkisiyle calisir.
    public class ResetPasswordDto
    {
        public int UserId { get; set; }
        public string NewPassword { get; set; }
    }
}
