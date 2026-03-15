namespace Entities.Concrete
{
    public class StockRequest : BaseEntity
    {
        // 1. Talep Eden (AMİR)
        public int SupervisorId { get; set; }
        // public AppUser Supervisor { get; set; } // İlişki sonra

        // 2. Malzemeyi Kullanacak Olan (MEMUR/PERSONEL)
        // Zimmet işlemi bu kişiye yapılacak.
        public int TargetPersonnelId { get; set; }
        // public AppUser TargetPersonnel { get; set; } // İlişki sonra

        // 3. Ne İstiyor?
        public int ProductId { get; set; }
        public int Quantity { get; set; } // Adet

        // 4. Durum (Depo Onayı)
        // 0: Bekliyor, 1: Depo Onayladı (Teslim Edildi), -1: Depo Reddetti (Stok Yok vs.)
        public int Status { get; set; }

        public string? Note { get; set; } // Örn: "Ahmet Bey'in laptopu bozuldu, acil lazım."
    }
}