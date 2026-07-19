import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Sayfalama, { dilimle } from "../components/Sayfalama";
import { useDil } from "../ceviri.jsx";
import { konumMetni } from "../konum.js";

function AllAssignmentsPage({ userRole }) {
  const { t, yerel } = useDil();
  const [allAssignments, setAllAssignments] = useState([]);
  const [personnel, setPersonnel] = useState([]);
  const [products, setProducts] = useState([]);
  const [zimmetModal, setZimmetModal] = useState(false); // dogrudan zimmet modali
  const [zimmetData, setZimmetData] = useState({ userId: "", productId: "" });
  const [sayfa, setSayfa] = useState(1);
  const BOYUT = 10;

  // Isim eslemeleri icin toleransli veri cekme
  const guvenliCek = (url, setter) => {
    fetch(url)
      .then((res) => (res.ok ? res.json() : null))
      .then((result) => {
        if (result && result.success) setter(result.data);
      })
      .catch(() => {});
  };

  const personelAdi = (id) =>
    personnel.find((p) => p.id === id)?.fullName || `Personel #${id}`;
  const urunAdi = (id) =>
    products.find((p) => p.id === id)?.name || `Ürün #${id}`;

  // 1. DÜZELTME: Fetch işlemini bir fonksiyonun içine sardık
  const fetchAllAssignments = () => {
    const token = localStorage.getItem("token");
    fetch("/api/Assignments/getall", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) {
          const errText = await res.text();
          toast.error("Sunucu hatası (" + res.status + "): " + errText);
          return null;
        }
        return res.json();
      })
      .then((result) => {
        if (result && result.success) setAllAssignments(result.data);
      })
      .catch((err) => console.error("Tüm zimmetler getirilemedi:", err));
  };

  // 2. DÜZELTME: useEffect ve return artık AllAssignmentsPage fonksiyonunun İÇİNDE!
  useEffect(() => {
    fetchAllAssignments();
    guvenliCek("/api/Users/getall", setPersonnel);
    guvenliCek("/api/Products/getall", setProducts);
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString(yerel, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // excel/csv çıktı alma kısmı
  const handleExport = () => {
    if (allAssignments.length === 0) {
      toast.error(t("Dışa aktarılacak veri bulunamadı"));
      return;
    }
    // excelin en üstündeki başlıklar
    const headers = [
      "Zimmet ID",
      "Personel",
      "Demirbas",
      "Seri No",
      "Verilis Tarihi",
      "Iade Tarihi",
      "Durum",
    ];
    // Urun adlarinda virgul olabilir; alanlari tirnak icine aliyoruz
    const rows = allAssignments.map((a) => [
      a.id,
      `"${personelAdi(a.userId)}"`,
      `"${urunAdi(a.productId)}"`,
      a.serialNumber || "Yok",
      formatDate(a.assignedDate),
      formatDate(a.returnDate),
      a.isActive ? "Aktif" : "İade Edildi",
    ]);

    // başiıkları ve satırları virgülle ayırıp birleştirme kısmı
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    // 4. BOM (\uFEFF) Eklemesi: Excel'de Türkçe karakterlerin bozulmasını kesin olarak engeller
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    // 5. İndirme işlemini tetikleyen sanal bir link oluşturuyoruz
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "Kurum_Zimmet_Raporu.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Dogrudan zimmet: talep sureci olmadan "bu demirbasi su personele zimmetle"
  const handleZimmetVer = (e) => {
    e.preventDefault();
    fetch("/api/Assignments/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: parseInt(zimmetData.productId, 10),
        userId: parseInt(zimmetData.userId, 10),
      }),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          setZimmetModal(false);
          setZimmetData({ userId: "", productId: "" });
          fetchAllAssignments();
          guvenliCek("/api/Products/getall", setProducts); // stok degisti
        } else {
          toast.error(t("Hata: ") + result.message);
        }
      })
      .catch(() => toast.error(t("Zimmet verilirken bir hata oluştu.")));
  };

  // Zimmetlenebilecekler: aktif personel + stogu olan demirbaslar
  const aktifPersonel = personnel.filter((p) => p.status);
  const zimmetlenebilirUrunler = products.filter(
    (p) => p.isDemirbas && p.stockQuantity > 0,
  );

  // Zimmet tutanagini yazdirma penceresinde acar (kullanici PDF olarak kaydedebilir)
  const handleTutanak = (a) => {
    const pencere = window.open("", "_blank", "width=800,height=900");
    if (!pencere) {
      toast.error(t("Tarayıcı açılır pencereyi engelledi."));
      return;
    }
    pencere.document.write(`<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><title>Zimmet Tutanağı #${a.id}</title>
<style>
  body { font-family: "Segoe UI", Arial, sans-serif; color: #1e293b; padding: 40px; }
  .baslik { text-align: center; border-bottom: 3px double #0f4c5c; padding-bottom: 16px; margin-bottom: 24px; }
  .baslik h2 { margin: 0; color: #0f4c5c; letter-spacing: 1px; }
  .baslik p { margin: 4px 0 0; color: #64748b; font-size: 0.9rem; }
  table { width: 100%; border-collapse: collapse; margin: 24px 0; }
  td { border: 1px solid #cbd5e1; padding: 10px 14px; }
  td:first-child { background: #f1f5f9; font-weight: 600; width: 40%; }
  .aciklama { font-size: 0.9rem; line-height: 1.7; text-align: justify; margin: 24px 0 48px; }
  .imzalar { display: flex; justify-content: space-between; margin-top: 60px; }
  .imza { text-align: center; width: 40%; }
  .imza .cizgi { border-top: 1px solid #1e293b; margin-top: 60px; padding-top: 8px; font-weight: 600; }
</style></head><body>
  <div class="baslik">
    <h2>ZİMMET TUTANAĞI</h2>
    <p>Depo &amp; Zimmet Yönetim Sistemi — Belge No: ZMT-${String(a.id).padStart(5, "0")}</p>
  </div>
  <table>
    <tr><td>Zimmet Numarası</td><td>#${a.id}</td></tr>
    <tr><td>Teslim Alan Personel</td><td>${personelAdi(a.userId)} (Sicil: ${a.userId})</td></tr>
    <tr><td>Demirbaş</td><td>${urunAdi(a.productId)}</td></tr>
    <tr><td>Seri Numarası</td><td>${a.serialNumber || "Belirtilmemiş"}</td></tr>
    <tr><td>Veriliş Tarihi</td><td>${formatDate(a.assignedDate)}</td></tr>
    <tr><td>İade Tarihi</td><td>${a.returnDate ? formatDate(a.returnDate) : "—"}</td></tr>
    <tr><td>Durum</td><td>${a.isActive ? "Aktif (Kullanımda)" : "İade Edildi"}</td></tr>
  </table>
  <p class="aciklama">
    Yukarıda bilgileri yer alan demirbaş malzeme, çalışır ve eksiksiz durumda
    tarafıma teslim edilmiştir. Malzemenin korunmasından, amacına uygun
    kullanılmasından ve görev değişikliği veya ayrılış durumunda eksiksiz iade
    edilmesinden sorumlu olduğumu kabul ederim.
  </p>
  <div class="imzalar">
    <div class="imza"><div class="cizgi">Teslim Eden (Depo Yetkilisi)</div></div>
    <div class="imza"><div class="cizgi">Teslim Alan (Personel)</div></div>
  </div>
  <script>window.onload = function () { window.print(); };</script>
</body></html>`);
    pencere.document.close();
  };

  return (
    <div>
      <h3 className="text-dark border-bottom pb-2 mb-4">
        <i className="bi bi-building me-2"></i>
        {t("Tüm Kurum Zimmetleri")}
      </h3>

      <div className="card shadow-sm border-warning">
        <div className="card-header bg-warning text-dark fw-bold d-flex justify-content-between align-items-center flex-wrap gap-2">
          <span>{t("Genel Demirbaş Takip Tablosu")}</span>
          <div className="d-flex gap-2">
            {userRole === "Admin" && (
              <button
                onClick={() => setZimmetModal(true)}
                className="btn btn-sm btn-primary fw-bold shadow-sm"
              >
                <i className="bi bi-plus-lg me-1"></i>
                {t("Yeni Zimmet Ver")}
              </button>
            )}
            <button
              onClick={handleExport}
              className="btn btn-sm btn-success fw-bold shadow-sm"
            >
              <i className="bi bi-filetype-csv me-1"></i>
              {t("Excel (CSV) Olarak İndir")}
            </button>
          </div>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive"><table className="table table-hover table-striped mb-0 text-center align-middle">
            <thead className="table-light">
              <tr>
                <th>{t("Zimmet ID")}</th>
                <th>{t("Personel")}</th>
                <th>{t("Demirbaş")}</th>
                <th>{t("Seri No")}</th>
                <th>{t("Veriliş Tarihi")}</th>
                <th>{t("İade Tarihi")}</th>
                <th>{t("Durum")}</th>
                <th>{t("Tutanak")}</th>
              </tr>
            </thead>
            <tbody>
              {dilimle(allAssignments, sayfa, BOYUT).map((a) => (
                <tr key={a.id}>
                  <td>#{a.id}</td>
                  <td>
                    <span className="badge bg-primary">
                      <i className="bi bi-person me-1"></i>
                      {personelAdi(a.userId)}
                    </span>
                  </td>
                  <td className="fw-semibold">{urunAdi(a.productId)}</td>
                  <td>
                    <span className="text-muted">
                      {a.serialNumber || t("Yok")}
                    </span>
                  </td>
                  <td className="small">{formatDate(a.assignedDate)}</td>
                  <td className="small">{formatDate(a.returnDate)}</td>
                  <td>
                    {a.isActive ? (
                      <span className="badge bg-success">
                        {t("Aktif (Kullanımda)")}
                      </span>
                    ) : (
                      <span className="badge bg-secondary">
                        {t("İade Edildi")}
                      </span>
                    )}
                  </td>
                  <td>
                    <button
                      onClick={() => handleTutanak(a)}
                      className="btn btn-sm btn-outline-secondary"
                      title={t("Zimmet tutanağını yazdır / PDF kaydet")}
                    >
                      <i className="bi bi-printer"></i>
                    </button>
                  </td>
                </tr>
              ))}
              {allAssignments.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center text-muted py-4">
                    {t("Sistemde kayıtlı hiçbir zimmet bulunmuyor.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table></div>
          <Sayfalama
            toplam={allAssignments.length}
            sayfa={sayfa}
            boyut={BOYUT}
            onSayfa={setSayfa}
          />
        </div>
      </div>

      {/* DOGRUDAN ZIMMET MODALI */}
      {zimmetModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
          onClick={() => setZimmetModal(false)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-shield-plus text-primary me-2"></i>
                  {t("Yeni Zimmet Ver")}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setZimmetModal(false)}
                ></button>
              </div>
              <form onSubmit={handleZimmetVer}>
                <div className="modal-body">
                  <p className="text-muted small">
                    {t(
                      "Talep süreci olmadan doğrudan zimmet verir (örn. işe yeni başlayan personele laptop teslimi). Stok düşer, zimmet kaydı ve TİF hareketi otomatik oluşur.",
                    )}
                  </p>
                  <label className="form-label small fw-bold text-secondary">
                    {t("Personel")}
                  </label>
                  <select
                    className="form-select mb-3"
                    required
                    value={zimmetData.userId}
                    onChange={(e) =>
                      setZimmetData({ ...zimmetData, userId: e.target.value })
                    }
                  >
                    <option value="">{t("-- Personel Seçin --")}</option>
                    {aktifPersonel.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.fullName} ({p.email})
                      </option>
                    ))}
                  </select>
                  <label className="form-label small fw-bold text-secondary">
                    {t("Demirbaş")}
                  </label>
                  <select
                    className="form-select"
                    required
                    value={zimmetData.productId}
                    onChange={(e) =>
                      setZimmetData({
                        ...zimmetData,
                        productId: e.target.value,
                      })
                    }
                  >
                    <option value="">{t("-- Demirbaş Seçin --")}</option>
                    {zimmetlenebilirUrunler.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({t("Stok")}: {p.stockQuantity})
                        {konumMetni(p, t) ? ` — 📍 ${konumMetni(p, t)}` : ""}
                      </option>
                    ))}
                  </select>
                  {/* Secili demirbasin konumu (personel malı nereden alacak) */}
                  {zimmetData.productId &&
                    (() => {
                      const secili = zimmetlenebilirUrunler.find(
                        (p) => String(p.id) === String(zimmetData.productId),
                      );
                      const yer = secili && konumMetni(secili, t);
                      return yer ? (
                        <div className="alert alert-primary bg-primary bg-opacity-10 border-0 small mt-2 mb-0">
                          <i className="bi bi-geo-alt-fill me-1"></i>
                          {t("Depo konumu")}: <strong>{yer}</strong>
                        </div>
                      ) : null;
                    })()}
                  {zimmetlenebilirUrunler.length === 0 && (
                    <small className="text-danger d-block mt-2">
                      {t("Stokta zimmetlenebilir demirbaş bulunmuyor.")}
                    </small>
                  )}
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setZimmetModal(false)}
                  >
                    {t("Vazgeç")}
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <i className="bi bi-shield-check me-1"></i>
                    {t("Zimmetle")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} // DÜZELTME: Fonksiyon en sonunda, tüm kodları kapsayacak şekilde kapatıldı!

export default AllAssignmentsPage;
