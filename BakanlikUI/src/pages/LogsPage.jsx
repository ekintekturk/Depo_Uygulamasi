import { useState, useEffect } from "react";
import Sayfalama, { dilimle } from "../components/Sayfalama";
import { useDil } from "../ceviri.jsx";

function LogsPage() {
  const { t, yerel } = useDil();
  const [logs, setLogs] = useState([]);
  const [products, setProducts] = useState([]);
  const [baslangic, setBaslangic] = useState("");
  const [bitis, setBitis] = useState("");
  const [search, setSearch] = useState("");
  const [sayfa, setSayfa] = useState(1);
  const BOYUT = 15;

  useEffect(() => {
    // Hata durumunda sayfa patlamasin diye toleransli cekiyoruz
    const guvenliCek = async (url, setter) => {
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const result = await res.json();
        if (result && result.success) setter(result.data);
      } catch (err) {
        console.error("Veri çekilemedi:", err);
      }
    };
    guvenliCek("/api/StockMovements/getall", setLogs);
    guvenliCek("/api/Products/getall", setProducts);
  }, []);

  const urunAdi = (id) =>
    products.find((p) => p.id === id)?.name || `Ürün #${id}`;

  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(yerel, options);
  };

  // Tarih araligi + urun adi/aciklama aramasina gore filtre
  const filtreliLoglar = logs.filter((log) => {
    const tarih = new Date(log.movementDate);
    if (baslangic && tarih < new Date(baslangic)) return false;
    if (bitis) {
      const bitisSonu = new Date(bitis);
      bitisSonu.setHours(23, 59, 59);
      if (tarih > bitisSonu) return false;
    }
    if (search) {
      const metin =
        `${urunAdi(log.productId)} ${log.description || ""}`.toLocaleLowerCase(
          "tr",
        );
      if (!metin.includes(search.toLocaleLowerCase("tr"))) return false;
    }
    return true;
  });

  return (
    <div>
      <h3 className="text-dark border-bottom pb-2 mb-4">
        <i className="bi bi-archive me-2"></i>
        {t("TİF Sistem İşlem Geçmişi")}
      </h3>
      <div className="card shadow-sm">
        <div className="p-3 border-bottom">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-4">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder={t("Ürün veya açıklama ara...")}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setSayfa(1);
                  }}
                />
              </div>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small text-secondary mb-1">
                {t("Başlangıç")}
              </label>
              <input
                type="date"
                className="form-control"
                value={baslangic}
                onChange={(e) => {
                  setBaslangic(e.target.value);
                  setSayfa(1);
                }}
              />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small text-secondary mb-1">
                {t("Bitiş")}
              </label>
              <input
                type="date"
                className="form-control"
                value={bitis}
                onChange={(e) => {
                  setBitis(e.target.value);
                  setSayfa(1);
                }}
              />
            </div>
            <div className="col-12 col-md-2">
              <button
                className="btn btn-outline-secondary w-100"
                onClick={() => {
                  setBaslangic("");
                  setBitis("");
                  setSearch("");
                  setSayfa(1);
                }}
              >
                {t("Temizle")}
              </button>
            </div>
          </div>
        </div>
        <div
          className="table-responsive"
          style={{ maxHeight: "600px", overflowY: "auto" }}
        >
          <table className="table table-sm table-hover mb-0 align-middle">
            <thead
              className="table-light"
              style={{ position: "sticky", top: 0, zIndex: 1 }}
            >
              <tr>
                <th className="ps-3">{t("Tarih")}</th>
                <th>{t("Tipi")}</th>
                <th>{t("Ürün")}</th>
                <th>{t("Miktar")}</th>
                <th>{t("Açıklama")}</th>
              </tr>
            </thead>
            <tbody>
              {filtreliLoglar.length > 0 ? (
                dilimle(filtreliLoglar, sayfa, BOYUT).map((log) => (
                  <tr key={log.id}>
                    <td className="text-muted small ps-3">
                      {formatDate(log.movementDate)}
                    </td>
                    <td>
                      <span
                        className={`badge ${log.movementType === "Çıkış" ? "bg-danger" : "bg-success"}`}
                      >
                        {t(log.movementType)}
                      </span>
                    </td>
                    <td className="fw-semibold">{urunAdi(log.productId)}</td>
                    <td>
                      <strong>{log.quantity}</strong>
                    </td>
                    <td className="small text-muted">{log.description}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    {logs.length > 0
                      ? t("Filtrelere uyan kayıt bulunamadı.")
                      : t("Henüz işlem kaydı yok.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Sayfalama
          toplam={filtreliLoglar.length}
          sayfa={sayfa}
          boyut={BOYUT}
          onSayfa={setSayfa}
        />
      </div>
    </div>
  );
}
export default LogsPage;
