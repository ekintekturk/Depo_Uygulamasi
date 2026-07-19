// Entities/Concrete/Product.cs
namespace Entities.Concrete
{
    public class Product : BaseEntity
    {
        public string Name { get; set; } // Örn: HP Laptop 15-dw3
        public string SerialNumber { get; set; } // Demirbaş Seri No
        public int StockQuantity { get; set; } // Stok Adedi
        public int CriticalLevel { get; set; } // Uyarı Seviyesi (Örn: 10'un altına düşerse uyar)
        public decimal Price { get; set; }

        public int CategoryId { get; set; }

        public bool IsDemirbas { get; set; }

        // --- DEPO KONUMU (opsiyonel) ---
        // Urunun depodaki fiziksel yeri: Koridor / Raf / Goz(Bolme).
        // Or. Aisle="A", Shelf="3", Bin="12" -> "A · Raf 3 · Göz 12".
        // Bos olabilir (eski urunler "Konumsuz" gorunur).
        public string? Aisle { get; set; }   // Koridor
        public string? Shelf { get; set; }   // Raf
        public string? Bin { get; set; }     // Göz / Bölme
    }
}