import { createContext, useContext, useState } from "react";

// ---- TR -> EN sozlugu ----
// Anahtar: arayuzde yazan Turkce metnin kendisi.
// Cevirisi olmayan metin oldugu gibi (Turkce) gorunur — sayfa asla bozulmaz.
const sozluk = {
  // Marka / genel
  "Depo & Zimmet": "Warehouse & Assets",
  "Yönetim Sistemi": "Management System",
  "Depo & Zimmet Yönetim Sistemi": "Warehouse & Asset Management System",
  "Yönetici": "Administrator",
  "Amir": "Supervisor",
  "Personel": "Personnel",
  "Vazgeç": "Cancel",
  "Onayla": "Confirm",
  "Kaydet": "Save",
  "Düzenle": "Edit",
  "Sil": "Delete",
  "Durum": "Status",
  "İşlem": "Actions",
  "Tarih": "Date",
  "Adet": "Quantity",
  "adet": "unit(s)",
  "Yok": "None",
  "Toplam": "Total",
  "kayıt": "records",
  "Sayfa": "Page",
  "Hata: ": "Error: ",
  "Değişiklikleri Kaydet": "Save Changes",
  "Menüyü aç": "Open menu",

  // Kenar menu
  "Gösterge Paneli": "Dashboard",
  "Ürünler ve Stok": "Products & Stock",
  "Zimmetlerim": "My Assets",
  "Taleplerim": "My Requests",
  "Yönetim Paneli": "Administration",
  "Talep Yönetimi": "Request Management",
  "Kurum Zimmetleri": "All Assignments",
  "TİF İşlem Geçmişi": "Transaction History",
  "Kategoriler": "Categories",
  "Hesap": "Account",
  "Hesabım": "My Account",
  "Oturum": "Session",
  "Çıkış Yap": "Log Out",

  // Giris sayfasi
  "Sisteme Giriş": "Sign In",
  "Bakanlık Depo ve Zimmet Yönetim Sistemi":
    "Ministry Warehouse & Asset Management System",
  "E-posta veya Kullanıcı Adı": "Email or Username",
  "E-posta adresinizi girin": "Enter your email address",
  "Şifre": "Password",
  "Giriş Yap": "Sign In",
  "Giriş Yapılıyor...": "Signing in...",
  "Giriş başarısız! E-posta veya şifre hatalı!":
    "Sign-in failed! Incorrect email or password.",
  "Giriş başarılı! Hoşgeldiniz.": "Signed in successfully. Welcome!",
  "Portfolyo İncelemesi İçin Hızlı Giriş": "Quick Sign-In for Portfolio Review",
  "Rol butonuna tıklayın, bilgiler otomatik dolsun, sonra Giriş Yap'a basın.":
    "Click a role button to auto-fill the credentials, then press Sign In.",
  "Depo & Zimmet Yönetim Sistemi — Portfolyo Demo © 2026":
    "Warehouse & Asset Management System — Portfolio Demo © 2026",
  "Tüm Envanter Tek Ekranda": "Your Entire Inventory on One Screen",
  "Kurum içindeki demirbaşlarınızı, personel zimmetlerini ve stok hareketlerini güvenli ve şeffaf bir şekilde yönetin.":
    "Manage your organization's fixed assets, personnel assignments and stock movements securely and transparently.",
  "Haftalık Rapor": "Weekly Report",
  "Güncel": "Up to date",
  "Zimmet Oranı": "Assignment Rate",

  // Gosterge paneli
  "Genel Bakış ve Analiz": "Overview & Analytics",
  "Toplam Ürün": "Total Products",
  "Aktif Zimmet": "Active Assignments",
  "Bekleyen Talep": "Pending Requests",
  "TİF Hareketi": "Stock Movements",
  "Ürün Stok Seviyeleri": "Product Stock Levels",
  "kritik seviyede": "at critical level",
  "Henüz ürün kaydı yok.": "No products recorded yet.",
  "Talep Durum Dağılımı": "Request Status Breakdown",
  "Henüz talep kaydı yok.": "No requests recorded yet.",
  "Amir Bekliyor": "Awaiting Supervisor",
  "Admin Bekliyor": "Awaiting Admin",
  "Onaylandı": "Approved",
  "Reddedildi": "Rejected",
  "İptal Edildi": "Cancelled",
  "Kritik Stok Uyarıları": "Critical Stock Alerts",
  "Tüm ürünler güvenli stok seviyesinde.":
    "All products are at safe stock levels.",
  "Ürün": "Product",
  "Mevcut Stok": "Current Stock",
  "Kritik Seviye": "Critical Level",
  "Acil tedarik gerekli": "Urgent restock needed",
  "Panel verileri yükleniyor...": "Loading dashboard data...",
  "Stok": "Stock",

  // Urunler sayfasi
  "Ürünler ve Stok Yönetimi": "Products & Stock Management",
  "Malzeme Talep Et": "Request Supplies",
  "-- Ürün Seçin --": "-- Select Product --",
  "Demirbaş": "Fixed Asset",
  "Gerekçe / Not": "Reason / Note",
  "Talep Gönder": "Submit Request",
  "Yeni Ürün Ekle": "Add New Product",
  "Ad": "Name",
  "Seri No (Varsa)": "Serial No (optional)",
  "Stok Adedi": "Stock Quantity",
  "Birim Fiyat": "Unit Price",
  "Kategori seçin (opsiyonel)": "Select category (optional)",
  "Zimmetlenebilir Demirbaş": "Assignable Fixed Asset",
  "Ürünü Kaydet": "Save Product",
  "Ürün veya seri no ara...": "Search product or serial no...",
  "Ürün Adı & Türü": "Product Name & Type",
  "Stok Durumu": "Stock Status",
  "Fiyat": "Price",
  "Sarf Malzemesi": "Consumable",
  "eşik": "threshold",
  // Depo konumu
  "Depo Konumu": "Storage Location",
  "Depo Konumu (opsiyonel)": "Storage Location (optional)",
  "Depo konumu": "Storage location",
  "Koridor": "Aisle",
  "Raf": "Shelf",
  "Göz": "Bin",
  "Konumsuz": "No location",
  "Tüm koridorlar": "All aisles",
  "Ürün, seri no veya konum ara...": "Search product, serial no or location...",
  "Kritik seviyede — acil tedarik gerekli":
    "Critical level — urgent restock needed",
  "Azalıyor — kritik eşiğe yaklaşıyor":
    "Running low — approaching critical threshold",
  "Güvenli stok seviyesi": "Safe stock level",
  "Stok girişi (mal kabul)": "Stock intake (goods receipt)",
  "Aramanızla eşleşen ürün bulunamadı.": "No products match your search.",
  "Kayıtlı ürün bulunmamaktadır.": "No products recorded.",
  "Stok Girişi": "Stock Intake",
  "Mevcut stok": "Current stock",
  "Girdiğiniz adet stoğun üzerine eklenir ve TİF geçmişine \"Giriş\" olarak işlenir.":
    "The quantity you enter is added on top of the current stock and recorded as an intake in the transaction history.",
  "Giriş Adedi": "Intake Quantity",
  "Açıklama (opsiyonel)": "Description (optional)",
  "Örn: Satın alma — Fatura No: 2026/154":
    "E.g.: Purchase — Invoice No: 2026/154",
  "Stoğa Ekle": "Add to Stock",
  "Ürünü Düzenle": "Edit Product",
  "Ürün Adı": "Product Name",
  "Seri No": "Serial No",
  "Kategori": "Category",
  "Kategorisiz": "Uncategorized",
  "Ürünü Sil": "Delete Product",
  "kalıcı olarak silinecek. (Zimmet/talep/TİF geçmişi olan ürünler kayıt bütünlüğü için silinemez.)":
    "will be permanently deleted. (Products with assignment/request/transaction history cannot be deleted, to preserve records.)",
  "Evet, Sil": "Yes, Delete",
  "Stok girişi sırasında bir hata oluştu.":
    "An error occurred during stock intake.",
  "Güncelleme sırasında bir hata oluştu.":
    "An error occurred while updating.",

  // Talep yonetimi
  "Tümü": "All",
  "Bekleyenler": "Pending",
  "Onaylananlar": "Approved",
  "Reddedilenler": "Rejected",
  "Miktar Bilgisi": "Item & Quantity",
  "Gerekçe": "Reason",
  "Adet İsteniyor": "unit(s) requested",
  "Sevk Et": "Forward",
  "Reddet": "Reject",
  "Admine Sevk Et": "Forward to Admin",
  "Talep": "Request",
  "depo onayı için Admin birimine sevk edilecek.":
    "will be forwarded to the Admin unit for warehouse approval.",
  "Talebi Onayla": "Approve Request",
  "stoktan düşülecek ve teslim edilecek:":
    "will be deducted from stock and delivered to:",
  "Onayla ve Teslim Et": "Approve & Deliver",
  "Talebi Reddet": "Reject Request",
  "Reddetme Sebebi": "Rejection Reason",
  "Örn: Bütçe yetersizliği nedeniyle bu dönem karşılanamıyor":
    "E.g.: Cannot be fulfilled this period due to budget constraints",
  "Sebep, talebi açan personelin talep notuna eklenir.":
    "The reason is appended to the requester's note.",
  "Bu filtreye uyan talep yok.": "No requests match this filter.",
  "Henüz talep bulunmuyor.": "No requests yet.",

  // Taleplerim
  "Yeni Talep Oluştur": "New Request",
  "Talepleriniz yükleniyor...": "Loading your requests...",
  "Amir Onayı Bekliyor": "Awaiting Supervisor Approval",
  "Depo Onayı Bekliyor": "Awaiting Warehouse Approval",
  "Onaylandı · Teslim Edildi": "Approved · Delivered",
  "İptal Ettiniz": "Cancelled by You",
  "Henüz hiç talep oluşturmadınız.": "You haven't created any requests yet.",
  "\"Ürünler ve Stok\" sayfasındaki formdan malzeme talep edebilirsiniz.":
    "You can request supplies from the form on the \"Products & Stock\" page.",
  "Reddedilen taleplerin red sebebi, talebin \"Gerekçe / Not\" alanına eklenir.":
    "For rejected requests, the rejection reason is appended to the \"Reason / Note\" field.",
  "Talebi İptal Et": "Cancel Request",
  "talebiniz geri çekilecek. Gerekirse yeniden talep açabilirsiniz.":
    "request will be withdrawn. You can create a new one if needed.",
  "Talebi geri çek": "Withdraw request",
  "İptal": "Cancel",
  "İptal sırasında bir hata oluştu.": "An error occurred while cancelling.",

  // Zimmetlerim
  "Üzerimdeki Zimmetler": "My Assigned Assets",
  "Demirbaş Listesi": "Asset List",
  "Zimmet ID": "Assignment ID",
  "Seri Numarası": "Serial Number",
  "Zimmet Tarihi": "Assignment Date",
  "Üzerimde Aktif": "In My Possession",
  "İade Edildi": "Returned",
  "İade Et": "Return",
  "Depoya İade Et": "Return to Warehouse",
  "üzerinizden düşülüp depo stoğuna geri eklenecek.":
    "will be removed from your possession and added back to warehouse stock.",
  "Üzerinize kayıtlı herhangi bir zimmet bulunmuyor.":
    "You have no assigned assets.",

  // Kurum zimmetleri
  "Tüm Kurum Zimmetleri": "All Organization Assignments",
  "Genel Demirbaş Takip Tablosu": "Master Asset Tracking Table",
  "Yeni Zimmet Ver": "New Assignment",
  "Excel (CSV) Olarak İndir": "Download as Excel (CSV)",
  "Veriliş Tarihi": "Issue Date",
  "İade Tarihi": "Return Date",
  "Tutanak": "Report",
  "Aktif (Kullanımda)": "Active (In Use)",
  "Zimmet tutanağını yazdır / PDF kaydet":
    "Print assignment report / save as PDF",
  "Sistemde kayıtlı hiçbir zimmet bulunmuyor.":
    "No assignments recorded in the system.",
  "Talep süreci olmadan doğrudan zimmet verir (örn. işe yeni başlayan personele laptop teslimi). Stok düşer, zimmet kaydı ve TİF hareketi otomatik oluşur.":
    "Assigns an asset directly without the request process (e.g. handing a laptop to a new hire). Stock is deducted; the assignment record and stock movement are created automatically.",
  "-- Personel Seçin --": "-- Select Personnel --",
  "-- Demirbaş Seçin --": "-- Select Asset --",
  "Stokta zimmetlenebilir demirbaş bulunmuyor.":
    "No assignable assets in stock.",
  "Zimmetle": "Assign",
  "Dışa aktarılacak veri bulunamadı": "No data to export",
  "Zimmet verilirken bir hata oluştu.":
    "An error occurred while assigning.",
  "Tarayıcı açılır pencereyi engelledi.": "The browser blocked the pop-up window.",

  // TIF gecmisi
  "TİF Sistem İşlem Geçmişi": "Stock Transaction History",
  "Ürün veya açıklama ara...": "Search product or description...",
  "Başlangıç": "From",
  "Bitiş": "To",
  "Temizle": "Clear",
  "Tipi": "Type",
  "Miktar": "Qty",
  "Açıklama": "Description",
  "Giriş": "In",
  "Çıkış": "Out",
  "Filtrelere uyan kayıt bulunamadı.": "No records match the filters.",
  "Henüz işlem kaydı yok.": "No transactions yet.",

  // Personel yonetimi
  "Personel Yönetimi": "Personnel Management",
  "+ Yeni Personel": "+ New Personnel",
  "Ad Soyad": "Full Name",
  "Kurum E-postası": "Corporate Email",
  "Geçici Şifre": "Temporary Password",
  "En az 6 karakter": "At least 6 characters",
  "Rol": "Role",
  "Bağlı Olduğu Amir": "Reports To",
  "Amiri yok": "No supervisor",
  "Personeli Oluştur": "Create Personnel",
  "E-posta": "Email",
  "Aktif": "Active",
  "Pasif": "Inactive",
  "Şifre sıfırla (yeni geçici şifre belirle)":
    "Reset password (set a new temporary password)",
  "Şifre Sıfırla": "Reset Password",
  "Şifresini unutan personel için yeni bir geçici şifre belirleyin. Personel giriş yaptıktan sonra \"Hesabım\" sayfasından kendi şifresini seçmelidir.":
    "Set a new temporary password for personnel who forgot theirs. After signing in, they should choose their own password on the \"My Account\" page.",
  "Yeni Geçici Şifre": "New Temporary Password",
  "Şifreyi Sıfırla": "Reset Password",
  "Personeli Düzenle": "Edit Personnel",
  "Hesap aktif": "Account active",
  "Pasif hesap sisteme giriş yapamaz (işten ayrılan personel için).":
    "An inactive account cannot sign in (for personnel who left).",
  "Personel eklenirken bir hata oluştu.":
    "An error occurred while creating personnel.",
  "Personel güncellenirken bir hata oluştu.":
    "An error occurred while updating personnel.",
  "Şifre sıfırlanırken bir hata oluştu.":
    "An error occurred while resetting the password.",

  // Kategoriler
  "Kategori Yönetimi": "Category Management",
  "+ Yeni Kategori": "+ New Category",
  "Kategori Adı": "Category Name",
  "Örn: Bilgi İşlem Donanımı": "E.g.: IT Hardware",
  "Kısa açıklama (opsiyonel)": "Short description (optional)",
  "Henüz kategori tanımlanmamış. İlk kategoriyi yukarıdan ekleyebilirsiniz.":
    "No categories defined yet. Add the first one above.",
  "Kategoriyi Sil": "Delete Category",
  "silinecek. (İçinde ürün olan kategori silinemez.)":
    "will be deleted. (A category containing products cannot be deleted.)",
  "Kategoriyi Düzenle": "Edit Category",
  "Kategori eklenirken bir hata oluştu.":
    "An error occurred while creating the category.",
  "Kategori güncellenirken bir hata oluştu.":
    "An error occurred while updating the category.",
  "Kategori silinirken bir hata oluştu.":
    "An error occurred while deleting the category.",

  // Hesabim
  "Şifre Değiştir": "Change Password",
  "Mevcut Şifre": "Current Password",
  "Yeni Şifre": "New Password",
  "Yeni Şifre (Tekrar)": "New Password (Repeat)",
  "Kaydediliyor...": "Saving...",
  "Şifreyi Güncelle": "Update Password",
  "Yeni şifreler birbiriyle uyuşmuyor!": "The new passwords do not match!",
  "Şifre değiştirilirken bir hata oluştu.":
    "An error occurred while changing the password.",
  "Kullanıcı": "User",
};

// ---- Dil baglami ----
const DilContext = createContext(null);

export function DilProvider({ children }) {
  const [dil, setDil] = useState(localStorage.getItem("dil") || "tr");

  const degistir = (yeni) => {
    localStorage.setItem("dil", yeni);
    setDil(yeni);
  };

  // t("Çıkış Yap") -> secili dil EN ise sozlukten cevirir, yoksa Turkce birakir
  const t = (metin) => (dil === "en" ? (sozluk[metin] ?? metin) : metin);

  // Tarih formatlamada kullanilacak yerel ayar
  const yerel = dil === "en" ? "en-US" : "tr-TR";

  return (
    <DilContext.Provider value={{ dil, degistir, t, yerel }}>
      {children}
    </DilContext.Provider>
  );
}

export function useDil() {
  return useContext(DilContext);
}

// Ust barda ve giris sayfasinda kullanilan kucuk TR/EN secici
export function DilSecici() {
  const { dil, degistir } = useDil();
  return (
    <div className="btn-group" role="group" aria-label="Dil / Language">
      {["tr", "en"].map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => degistir(d)}
          className={`btn btn-sm ${
            dil === d ? "btn-primary" : "btn-outline-secondary"
          }`}
          style={{ minWidth: 44, fontWeight: 600 }}
        >
          {d.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
