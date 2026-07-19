import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useDil } from "../ceviri.jsx";

function DashboardPage() {
  const { t } = useDil();
  const [products, setProducts] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [requests, setRequests] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      // Yetki yoksa veya hata olursa sayfa patlamaz, o blok bos kalir.
      // Token'i elle eklemiyoruz: api-setup.js her /api istegine otomatik ekliyor.
      const guvenliCek = async (url) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return [];
          const sonuc = await res.json();
          return sonuc.data || [];
        } catch {
          return [];
        }
      };

      const [p, a, r, m] = await Promise.all([
        guvenliCek("/api/Products/getall"),
        guvenliCek("/api/Assignments/getall"),
        guvenliCek("/api/StockRequests/getall"),
        guvenliCek("/api/StockMovements/getall"),
      ]);

      setProducts(p);
      setAssignments(a);
      setRequests(r);
      setMovements(m);
      setLoading(false);
    };

    fetchAll();
  }, []);

  // --- GERCEK VERIDEN TURETILEN OZETLER ---
  const aktifZimmet = assignments.filter((a) => a.isActive).length;
  const bekleyenTalep = requests.filter(
    (r) => r.status === 0 || r.status === 2,
  ).length;
  const kritikUrunler = products.filter(
    (p) => p.stockQuantity <= p.criticalLevel,
  );

  // Bar grafik: stogu en yuksek 8 urun (kritik seviyedekiler kirmizi)
  // Eksende kisaltilmis ad gorunur; uzerine gelince tooltip TAM adi gosterir.
  const stokGrafik = [...products]
    .sort((x, y) => y.stockQuantity - x.stockQuantity)
    .slice(0, 8)
    .map((p) => ({
      ad: p.name.length > 16 ? p.name.slice(0, 15) + "…" : p.name,
      tamAd: p.name,
      stok: p.stockQuantity,
      kritikMi: p.stockQuantity <= p.criticalLevel,
    }));

  // Pasta grafik: talep durum dagilimi
  const durumSay = (s) => requests.filter((r) => r.status === s).length;
  const talepGrafik = [
    { name: t("Amir Bekliyor"), value: durumSay(0), renk: "#94a3b8" },
    { name: t("Admin Bekliyor"), value: durumSay(2), renk: "#38bdf8" },
    { name: t("Onaylandı"), value: durumSay(1), renk: "#22c55e" },
    { name: t("Reddedildi"), value: durumSay(-1), renk: "#ef4444" },
    { name: t("İptal Edildi"), value: durumSay(-2), renk: "#cbd5e1" },
  ].filter((d) => d.value > 0);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border" style={{ color: "var(--marka)" }}></div>
        <p className="text-muted mt-2">{t("Panel verileri yükleniyor...")}</p>
      </div>
    );
  }

  return (
    <div className="container-fluid py-2">
      <h3 className="fw-bold mb-4" style={{ color: "var(--marka)" }}>
        <i className="bi bi-speedometer2 me-2"></i>
        {t("Genel Bakış ve Analiz")}
      </h3>

      {/* 4'LU BILGI KARTLARI */}
      <div className="row g-4 mb-4">
        <div className="col-6 col-lg-3">
          <div className="card stat-card shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="icon-chip bg-primary bg-opacity-10 text-primary">
                <i className="bi bi-box-seam"></i>
              </div>
              <div>
                <div className="text-muted small fw-semibold">
                  {t("Toplam Ürün")}
                </div>
                <h3 className="fw-bold m-0">{products.length}</h3>
              </div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card stat-card shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="icon-chip bg-info bg-opacity-10 text-info">
                <i className="bi bi-shield-check"></i>
              </div>
              <div>
                <div className="text-muted small fw-semibold">
                  {t("Aktif Zimmet")}
                </div>
                <h3 className="fw-bold m-0">{aktifZimmet}</h3>
              </div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card stat-card shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="icon-chip bg-warning bg-opacity-10 text-warning">
                <i className="bi bi-inbox"></i>
              </div>
              <div>
                <div className="text-muted small fw-semibold">
                  {t("Bekleyen Talep")}
                </div>
                <h3 className="fw-bold m-0">{bekleyenTalep}</h3>
              </div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card stat-card shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="icon-chip bg-secondary bg-opacity-10 text-secondary">
                <i className="bi bi-arrow-left-right"></i>
              </div>
              <div>
                <div className="text-muted small fw-semibold">
                  {t("TİF Hareketi")}
                </div>
                <h3 className="fw-bold m-0">{movements.length}</h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* GRAFIKLER */}
      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="card stat-card shadow-sm p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold m-0 text-dark">
                {t("Ürün Stok Seviyeleri")}
              </h5>
              <small className="text-muted">
                <span
                  className="d-inline-block rounded-circle me-1"
                  style={{
                    width: 10,
                    height: 10,
                    backgroundColor: "#ef4444",
                  }}
                ></span>
                {t("kritik seviyede")}
              </small>
            </div>
            {stokGrafik.length === 0 ? (
              <p className="text-muted text-center my-5">
                {t("Henüz ürün kaydı yok.")}
              </p>
            ) : (
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer>
                  <BarChart
                    data={stokGrafik}
                    margin={{ top: 5, right: 10, bottom: 45, left: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis
                      dataKey="ad"
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      angle={-30}
                      textAnchor="end"
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip
                      cursor={{ fill: "rgba(15, 76, 92, 0.06)" }}
                      labelFormatter={(etiket, yuk) =>
                        yuk && yuk[0] ? yuk[0].payload.tamAd : etiket
                      }
                    />
                    <Bar dataKey="stok" name={t("Stok")} radius={[6, 6, 0, 0]}>
                      {stokGrafik.map((girdi, i) => (
                        <Cell
                          key={i}
                          fill={girdi.kritikMi ? "#ef4444" : "#0f4c5c"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card stat-card shadow-sm p-4 h-100">
            <h5 className="fw-bold mb-3 text-dark">
              {t("Talep Durum Dağılımı")}
            </h5>
            {talepGrafik.length === 0 ? (
              <p className="text-muted text-center my-5">
                {t("Henüz talep kaydı yok.")}
              </p>
            ) : (
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={talepGrafik}
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      {talepGrafik.map((girdi, i) => (
                        <Cell key={i} fill={girdi.renk} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      wrapperStyle={{ fontSize: "0.8rem" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KRITIK STOK UYARILARI */}
      <div className="card stat-card shadow-sm">
        <div className="card-body">
          <h5 className="fw-bold text-dark mb-3">
            <i className="bi bi-exclamation-triangle text-danger me-2"></i>
            {t("Kritik Stok Uyarıları")}
          </h5>
          {kritikUrunler.length === 0 ? (
            <p className="text-success m-0">
              <i className="bi bi-check-circle me-2"></i>
              {t("Tüm ürünler güvenli stok seviyesinde.")}
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th>{t("Ürün")}</th>
                    <th>{t("Mevcut Stok")}</th>
                    <th>{t("Kritik Seviye")}</th>
                    <th>{t("Durum")}</th>
                  </tr>
                </thead>
                <tbody>
                  {kritikUrunler.map((p) => (
                    <tr key={p.id}>
                      <td className="fw-semibold">{p.name}</td>
                      <td>{p.stockQuantity}</td>
                      <td>{p.criticalLevel}</td>
                      <td>
                        <span className="badge bg-danger">
                          {t("Acil tedarik gerekli")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
