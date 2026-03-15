// Entities/Concrete/AppUser.cs
namespace Entities.Concrete
{
    public class AppUser : BaseEntity
    {
       // public string SicilNo { get; set; } // TCKN yerine bunu kullanıyoruz!
        public string FullName { get; set; }
    
        public string Email { get; set; }
       // public string Title { get; set; } // Ünvan (Mühendis, Şef vb.)

        // Şifreleme için (Auth işlemleri)
        public byte[] PasswordHash { get; set; }
        public byte[] PasswordSalt { get; set; }

        // --- HİYERARŞİ (Amir-Memur İlişkisi) ---
        public int? SupervisorId { get; set; } // Amirinin ID'si
        public AppUser Supervisor { get; set; } //Amir
        public string Role { get; set; }
        public bool Status { get; set; } // Kullanıcı aktif mi?
    }
    // İlişki DbContext'te 
}
