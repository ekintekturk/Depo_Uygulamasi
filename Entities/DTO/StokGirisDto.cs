namespace Entities.DTO
{
    // Depoya mal kabul (stok girisi) icin gerekli bilgiler.
    // Urun duzenleme ekranindan farki: stok DEGISTIRILMEZ, uzerine EKLENIR
    // ve her giris TIF gecmisine "Giriş" hareketi olarak islenir.
    public class StokGirisDto
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
        public string? Note { get; set; } // Or. "Satın alma - Fatura No: 2026/154"
    }
}
