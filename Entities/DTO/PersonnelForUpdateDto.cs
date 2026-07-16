namespace Entities.DTO
{
    // Admin'in mevcut personeli duzenlemesi icin:
    // ad, rol, amir ve aktif/pasif durumu. Sifre burada DEGISTIRILMEZ
    // (sifre islemi kullanicinin kendisine ait: Auth/changepassword).
    public class PersonnelForUpdateDto
    {
        public int Id { get; set; }
        public string FullName { get; set; }
        public string Role { get; set; } // Admin / Supervisor / User
        public int? SupervisorId { get; set; }
        public bool Status { get; set; } // false = hesap pasif, giris yapamaz
    }
}
