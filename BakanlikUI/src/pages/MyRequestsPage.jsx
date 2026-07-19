import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Sayfalama, { dilimle } from "../components/Sayfalama";
import OnayModal from "../components/OnayModal";
import { useDil } from "../ceviri.jsx";

// "Taleplerim": personelin actigi taleplerin akibetini gordugu sayfa.
// Talep Yonetimi'nden farki: SADECE kendi talepleri gelir (backend token'dan bulur)
// ve islem butonu yoktur — durum takibi icindir.
function MyRequestsPage() {
  const { t, yerel } = useDil();
  const [requests, setRequests] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sayfa, setSayfa] = useState(1);
  const [onay, setOnay] = useState(null); // iptal onay modali
  const BOYUT = 10;

  const urunAdi = (id) =>
    products.find((p) => p.id === id)?.name || `Ürün #${id}`;

  const guvenliCek = async (url, setter) => {
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const result = await res.json();
      if (result && result.success) setter(result.data);
    } catch {
      /* sayfa patlamasin */
    }
  };

  useEffect(() => {
    Promise.all([
      guvenliCek("/api/StockRequests/getmyrequests", setRequests),
      guvenliCek("/api/Products/getall", setProducts),
    ]).finally(() => setLoading(false));
  }, []);

  // Bekleyen talebi geri cekme (backend yalnizca talebin sahibine izin verir)
  const handleCancel = (id) => {
    fetch(`/api/StockRequests/cancel?id=${id}`, { method: "POST" })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          guvenliCek("/api/StockRequests/getmyrequests", setRequests);
        } else {
          toast.error(t("Hata: ") + result.message);
        }
      })
      .catch(() => toast.error(t("İptal sırasında bir hata oluştu.")));
  };

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString(yerel, {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-";

  const durumRozeti = (status) => {
    if (status === 0)
      return (
        <span className="badge bg-secondary">{t("Amir Onayı Bekliyor")}</span>
      );
    if (status === 2)
      return (
        <span className="badge bg-info text-dark">
          {t("Depo Onayı Bekliyor")}
        </span>
      );
    if (status === 1)
      return (
        <span className="badge bg-success">
          {t("Onaylandı · Teslim Edildi")}
        </span>
      );
    if (status === -2)
      return (
        <span className="badge bg-dark-subtle text-dark">
          {t("İptal Ettiniz")}
        </span>
      );
    return <span className="badge bg-danger">{t("Reddedildi")}</span>;
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border" style={{ color: "var(--marka)" }}></div>
        <p className="text-muted mt-2">{t("Talepleriniz yükleniyor...")}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-4 flex-wrap gap-2">
        <h3 className="text-dark m-0">
          <i className="bi bi-send me-2"></i>
          {t("Taleplerim")}
        </h3>
        <Link to="/" className="btn btn-primary btn-sm">
          <i className="bi bi-plus-lg me-1"></i>
          {t("Yeni Talep Oluştur")}
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th className="ps-3">{t("Tarih")}</th>
                <th>{t("Ürün")}</th>
                <th>{t("Adet")}</th>
                <th>{t("Gerekçe / Not")}</th>
                <th>{t("Durum")}</th>
                <th>{t("İşlem")}</th>
              </tr>
            </thead>
            <tbody>
              {dilimle(requests, sayfa, BOYUT).map((r) => (
                <tr key={r.id}>
                  <td className="ps-3 small text-muted">
                    {formatDate(r.createdDate)}
                  </td>
                  <td className="fw-semibold">{urunAdi(r.productId)}</td>
                  <td>{r.quantity}</td>
                  <td
                    className="small text-muted"
                    style={{ maxWidth: 320 }}
                    title={r.note || ""}
                  >
                    {r.note || "-"}
                  </td>
                  <td>{durumRozeti(r.status)}</td>
                  <td>
                    {(r.status === 0 || r.status === 2) && (
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        title={t("Talebi geri çek")}
                        onClick={() =>
                          setOnay({
                            baslik: t("Talebi İptal Et"),
                            mesaj: `"${urunAdi(r.productId)}" ${t("talebiniz geri çekilecek. Gerekirse yeniden talep açabilirsiniz.")}`,
                            buton: t("Talebi İptal Et"),
                            ikon: "bi-x-circle",
                            aksiyon: () => handleCancel(r.id),
                          })
                        }
                      >
                        <i className="bi bi-x-circle me-1"></i>
                        {t("İptal")}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-5">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                    {t("Henüz hiç talep oluşturmadınız.")}
                    <br />
                    <small>
                      {t(
                        '"Ürünler ve Stok" sayfasındaki formdan malzeme talep edebilirsiniz.',
                      )}
                    </small>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Sayfalama
          toplam={requests.length}
          sayfa={sayfa}
          boyut={BOYUT}
          onSayfa={setSayfa}
        />
      </div>

      {requests.some((r) => r.status === -1) && (
        <p className="text-muted small mt-3">
          <i className="bi bi-info-circle me-1"></i>
          {t(
            'Reddedilen taleplerin red sebebi, talebin "Gerekçe / Not" alanına eklenir.',
          )}
        </p>
      )}

      <OnayModal ayar={onay} onKapat={() => setOnay(null)} />
    </div>
  );
}

export default MyRequestsPage;
