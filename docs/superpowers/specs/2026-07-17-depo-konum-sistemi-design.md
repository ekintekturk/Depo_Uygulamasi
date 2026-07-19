# Depo Konum/Raf Sistemi — Faz 1 (Tasarım)

**Tarih:** 2026-07-17
**Amaç:** Uygulamaya "nerede" boyutunu eklemek. Şu an sistem bir şeyin *kaç
tane* olduğunu biliyor ama *nerede* olduğunu bilmiyor — bu yüzden "depo"dan
çok genel bir stok defteri gibi hissettiriyor. Konum eklenince stok
defterinden depo/WMS kimliğine geçilir.

## Kapsam (bu faz)

Dahil:
- `Product`'a üç opsiyonel konum alanı: Koridor / Raf / Göz
- Ürün ekle + düzenle formunda konum alanları
- Ürün tablosunda konum rozeti (boşsa "Konumsuz")
- Aramanın konumu da kapsaması + koridora göre hızlı filtre
- Mal kabul (stok girişi) ve "Yeni Zimmet Ver" ekranlarında seçili ürünün
  konumunun görünmesi (personel malı nereden alacağını bilir)
- Tüm yeni metinlerin TR/EN sözlüğüne eklenmesi

Hariç (sonraki faz):
- Depo Yerleşimi (harita) sayfası — ürünleri Koridor→Raf gruplayan görsel ekran
- Barkod, ürün görseli/thumbnail
- Konum ustası tablo (şimdilik ürün üstünde yapılandırılmış alanlar yeterli)

## Veri modeli

`Entities/Concrete/Product.cs` içine üç alan (hepsi nullable/opsiyonel):
- `Aisle` (Koridor) — string?, ≤ 10
- `Shelf` (Raf) — string?, ≤ 10
- `Bin` (Göz/Bölme) — string?, ≤ 10

Serbest metin string; "A", "01", "R3" gibi esnek kodlara izin verir.
Opsiyonel oldukları için mevcut ürünler bozulmaz.

**Migration:** `dotnet ef migrations add AddedProductLocation` (DataAccess).
Snapshot Role dahil senkron olduğundan yeni migration'ın SADECE Aisle/Shelf/Bin
eklediği, üretilen `Up()` elle doğrulanır. Canlıda Program.cs
`Database.Migrate()` ile otomatik uygulanır.

## Backend

- `ProductManager.Add`/`Update`: konum alanlarına uzunluk sınırı (≤10).
  Küfür filtresi UYGULANMAZ (bunlar kod, serbest metin değil).
- Yeni controller/endpoint yok — Products/add ve /update zaten tüm nesneyi
  taşıyor, yeni alanlar otomatik döner.

## Frontend

- Ortak yardımcı `konumMetni(p)` → "A · Raf 3 · Göz 12" veya "Konumsuz".
  Tek yerden basılır (tablo, mal kabul, zimmet ver).
- `ProductsPage`: ekle formuna + düzenleme modalına 3 alan; tabloda ad
  altında konum rozeti; arama metnine konum eklenir; üstte koridor filtresi
  (Tüm koridorlar / mevcut koridorlar dinamik).
- Stok girişi modalı ve `AllAssignmentsPage` "Yeni Zimmet Ver" ürün
  seçiminde konum gösterilir.

## Doğrulama

1. Backend build + `dotnet ef migrations add` üretilen Up() incele (yalnız 3 kolon).
2. Frontend build.
3. Deploy sonrası canlıda: migration uygulandı mı (kolonlar var mı); bir ürüne
   konum ata → tabloda rozet, aramada "A-3" ile bul, koridor filtresiyle süz;
   mal kabul/zimmet ver ekranında konum görünüyor mu; EN dilinde kontrol.
