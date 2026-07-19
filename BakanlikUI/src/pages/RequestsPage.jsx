import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Sayfalama, { dilimle } from "../components/Sayfalama";
import OnayModal from "../components/OnayModal";
import { useDil } from "../ceviri.jsx";

function RequestsPage({ userRole }) {
  const { t, yerel } = useDil();
  const [requests, setRequests] = useState([]);
  const [filtre, setFiltre] = useState("hepsi");
  const [sayfa, setSayfa] = useState(1);
  const BOYUT = 10;
  const [redModal, setRedModal] = useState(null); // reddedilecek talep id'si
  const [redSebep, setRedSebep] = useState("");
  const [onay, setOnay] = useState(null); // onaylama/sevk onay modali
  const [products, setProducts] = useState([]);
  const [personnel, setPersonnel] = useState([]);

  const urunAdi = (id) =>
    products.find((p) => p.id === id)?.name || `Ürün #${id}`;
  const personelAdi = (id) =>
    personnel.find((p) => p.id === id)?.fullName || `Personel #${id}`;

  const fetchRequests = () => {
    const token = localStorage.getItem("token");
    fetch("/api/StockRequests/getall", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((result) => {
        if (result && result.success) setRequests(result.data);
      });
  };

  useEffect(() => {
    fetchRequests();
    // Isim eslemeleri (toleransli)
    const guvenliCek = (url, setter) => {
      fetch(url)
        .then((res) => (res.ok ? res.json() : null))
        .then((result) => {
          if (result && result.success) setter(result.data);
        })
        .catch(() => {});
    };
    guvenliCek("/api/Products/getall", setProducts);
    guvenliCek("/api/Users/getall", setPersonnel);
  }, []);

  const handleApprove = (id) => {
    const token = localStorage.getItem("token");
    fetch(`/api/StockRequests/approve?id=${id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) toast.success(result.message);
        else toast.error("Hata: " + result.message);
        if (result.success) fetchRequests(); // Sadece tabloyu yenile
      });
  };

  // Reddetme artik cirkin window.prompt yerine sebep soran modal ile
  const handleReject = (id) => {
    setRedSebep("");
    setRedModal(id);
  };

  const handleRejectConfirm = (e) => {
    e.preventDefault();
    fetch(
      `/api/StockRequests/reject?id=${redModal}&reason=${encodeURIComponent(redSebep)}`,
      { method: "POST" },
    )
      .then((res) => res.json())
      .then((result) => {
        if (result.success) toast.success(result.message);
        else toast.error("Hata: " + result.message);
        if (result.success) {
          setRedModal(null);
          fetchRequests();
        }
      });
  };

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString(yerel, {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-";

  // Durum filtresi
  const filtreliTalepler = requests.filter((r) => {
    if (filtre === "bekleyen") return r.status === 0 || r.status === 2;
    if (filtre === "onayli") return r.status === 1;
    if (filtre === "red") return r.status === -1;
    return true;
  });

  const handleForward = (id) => {
    const token = localStorage.getItem("token");
    fetch(`/api/StockRequests/forward?id=${id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) toast.success(result.message);
        else toast.error("Hata: " + result.message);
        if (result.success) fetchRequests();
      });
  };

  return (
    <div>
      <h3 className="text-dark border-bottom pb-2 mb-4">
        <i className="bi bi-inbox me-2"></i>
        {t("Talep Yönetimi")}
      </h3>
      <div className="card shadow-sm">
        <div className="p-3 border-bottom d-flex gap-2 flex-wrap">
          {[
            { k: "hepsi", ad: t("Tümü") },
            { k: "bekleyen", ad: t("Bekleyenler") },
            { k: "onayli", ad: t("Onaylananlar") },
            { k: "red", ad: t("Reddedilenler") },
          ].map((f) => (
            <button
              key={f.k}
              className={`btn btn-sm ${filtre === f.k ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => {
                setFiltre(f.k);
                setSayfa(1); // filtre degisince ilk sayfaya don
              }}
            >
              {f.ad}
            </button>
          ))}
        </div>
        <div className="table-responsive"><table className="table table-hover mb-0 align-middle">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>{t("Tarih")}</th>
              <th>{t("Miktar Bilgisi")}</th>
              <th>{t("Gerekçe")}</th>
              <th>{t("Durum")}</th>
              <th>{t("İşlem")}</th>
            </tr>
          </thead>
          <tbody>
            {dilimle(filtreliTalepler, sayfa, BOYUT).map((req) => (
              <tr key={req.id}>
                <td>#{req.id}</td>
                <td className="small text-muted">
                  {formatDate(req.createdDate)}
                </td>
                <td>
                  <span className="fw-semibold">
                    {urunAdi(req.productId)}
                  </span>{" "}
                  <br />
                  <small className="text-danger fw-bold">
                    {req.quantity} {t("Adet İsteniyor")}
                  </small>
                  <br />
                  <small className="text-muted">
                    <i className="bi bi-person me-1"></i>
                    {personelAdi(req.targetPersonnelId)}
                  </small>
                </td>
                <td>{req.note || "-"}</td>
                <td>
                  {req.status === 0 && (
                    <span className="badge bg-secondary">
                      {t("Amir Bekliyor")}
                    </span>
                  )}
                  {req.status === 2 && (
                    <span className="badge bg-info text-dark">
                      {t("Admin Bekliyor")}
                    </span>
                  )}
                  {req.status === 1 && (
                    <span className="badge bg-success">{t("Onaylandı")}</span>
                  )}
                  {req.status === -1 && (
                    <span className="badge bg-danger">{t("Reddedildi")}</span>
                  )}
                  {req.status === -2 && (
                    <span className="badge bg-dark-subtle text-dark">
                      {t("İptal Edildi")}
                    </span>
                  )}
                </td>
                <td>
                  {req.status === 0 && userRole === "Supervisor" && (
                    <div className="btn-group">
                      <button
                        onClick={() =>
                          setOnay({
                            baslik: t("Admine Sevk Et"),
                            mesaj: `${t("Talep")} #${req.id} ${t("depo onayı için Admin birimine sevk edilecek.")}`,
                            buton: t("Sevk Et"),
                            renk: "info",
                            ikon: "bi-arrow-right-circle",
                            aksiyon: () => handleForward(req.id),
                          })
                        }
                        className="btn btn-sm btn-info"
                      >
                        {t("Sevk Et")}
                      </button>
                      <button
                        onClick={() => handleReject(req.id)}
                        className="btn btn-sm btn-danger"
                      >
                        {t("Reddet")}
                      </button>
                    </div>
                  )}
                  {req.status === 2 && userRole === "Admin" && (
                    <div className="btn-group">
                      <button
                        onClick={() =>
                          setOnay({
                            baslik: t("Talebi Onayla"),
                            mesaj: `${urunAdi(req.productId)} (${req.quantity} ${t("adet")}) ${t("stoktan düşülecek ve teslim edilecek:")} ${personelAdi(req.targetPersonnelId)}`,
                            buton: t("Onayla ve Teslim Et"),
                            renk: "success",
                            ikon: "bi-check-circle",
                            aksiyon: () => handleApprove(req.id),
                          })
                        }
                        className="btn btn-sm btn-success"
                      >
                        {t("Onayla")}
                      </button>
                      <button
                        onClick={() => handleReject(req.id)}
                        className="btn btn-sm btn-danger"
                      >
                        {t("Reddet")}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {filtreliTalepler.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center text-muted py-4">
                  {requests.length > 0
                    ? t("Bu filtreye uyan talep yok.")
                    : t("Henüz talep bulunmuyor.")}
                </td>
              </tr>
            )}
          </tbody>
        </table></div>
        <Sayfalama
          toplam={filtreliTalepler.length}
          sayfa={sayfa}
          boyut={BOYUT}
          onSayfa={setSayfa}
        />
      </div>

      <OnayModal ayar={onay} onKapat={() => setOnay(null)} />

      {/* RED SEBEBI MODALI */}
      {redModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
          onClick={() => setRedModal(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-x-circle text-danger me-2"></i>
                  {t("Talebi Reddet")} (#{redModal})
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRedModal(null)}
                ></button>
              </div>
              <form onSubmit={handleRejectConfirm}>
                <div className="modal-body">
                  <label className="form-label small fw-bold text-secondary">
                    {t("Reddetme Sebebi")}
                  </label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder={t(
                      "Örn: Bütçe yetersizliği nedeniyle bu dönem karşılanamıyor",
                    )}
                    required
                    value={redSebep}
                    onChange={(e) => setRedSebep(e.target.value)}
                  ></textarea>
                  <small className="text-muted">
                    {t("Sebep, talebi açan personelin talep notuna eklenir.")}
                  </small>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setRedModal(null)}
                  >
                    {t("Vazgeç")}
                  </button>
                  <button type="submit" className="btn btn-danger">
                    {t("Talebi Reddet")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default RequestsPage;
