import React, { useState, useEffect } from "react";
// Recharts kütüphanesinden grafikleri içeri aktarıyoruz
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

function DashboardPage() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeAssignments: 0,
    pendingRequests: 0,
    totalLogs: 0,
  });

  // HATA TOLERANSLI (GÜVENLİ) VERİ ÇEKME İŞLEMİ
  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      let pCount = 0,
        aCount = 0,
        rCount = 0,
        lCount = 0;

      try {
        // 1. Ürünleri Çek
        const pRes = await fetch("https://localhost:7198/api/Products/getall", {
          headers,
        });
        if (pRes.ok) {
          const pData = await pRes.json();
          pCount = pData.data?.length || 0;
        }

        // 2. Zimmetleri Çek (Yetkisizse hata fırlatmaz, sadece 0 sayar)
        const aRes = await fetch(
          "https://localhost:7198/api/Assignments/getall",
          { headers },
        );
        if (aRes.ok) {
          const aData = await aRes.json();
          lCount = aData.data?.length || 0; // Toplam hareket
          aCount = aData.data?.filter((a) => a.isActive).length || 0; // Sadece aktif olanlar
        }

        // 3. Talepleri Çek
        const rRes = await fetch("https://localhost:7198/api/Requests/getall", {
          headers,
        });

        if (rRes.ok) {
          const rData = await Rres.json();
          rCount =
            rData.data?.filter((r) => r.status === "Bekliyor").length || 0;
        }

        // Ekrana bas
        setStats({
          totalProducts: pCount,
          activeAssignments: aCount,
          pendingRequests: rCount,
          totalLogs: lCount,
        });
      } catch (err) {
        console.error("Dashboard verileri çekilirken hata oluştu:", err);
      }
    };

    fetchDashboardData();
  }, []);

  // GRAFİK İÇİN DİNAMİK VERİLER
  const pieData = [
    { name: "Aktif Zimmet", value: stats.activeAssignments },
    {
      name: "Boşta Duran",
      value: Math.max(0, stats.totalProducts - stats.activeAssignments),
    },
  ];
  const PIE_COLORS = ["#0dcaf0", "#e9ecef"]; // Kurumsal Mavi ve Gri

  // Çizgi grafik için örnek veri (İleride backend'den aylık bazda çekilebilir)
  const lineData = [
    { name: "Oca", islem: Math.floor(stats.totalLogs * 0.2) },
    { name: "Şub", islem: Math.floor(stats.totalLogs * 0.5) },
    { name: "Mar", islem: stats.totalLogs },
    { name: "Nis", islem: 0 },
  ];

  return (
    <div className="container-fluid py-4">
      <h3 className="fw-bold mb-4" style={{ color: "#0f4c5c" }}>
        📊 Genel Bakış ve Analiz
      </h3>

      {/* 4'LÜ BİLGİ KARTLARI */}
      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100 border-start border-primary border-4">
            <div className="d-flex align-items-center">
              <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary me-3 fs-4">
                📦
              </div>
              <div>
                <small
                  className="text-muted fw-bold d-block"
                  style={{ letterSpacing: "1px" }}
                >
                  TOPLAM ÜRÜN
                </small>
                <h2 className="fw-bolder m-0">{stats.totalProducts}</h2>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100 border-start border-info border-4">
            <div className="d-flex align-items-center">
              <div className="p-3 rounded-circle bg-info bg-opacity-10 text-info me-3 fs-4">
                🛡️
              </div>
              <div>
                <small
                  className="text-muted fw-bold d-block"
                  style={{ letterSpacing: "1px" }}
                >
                  AKTİF ZİMMET
                </small>
                <h2 className="fw-bolder m-0">{stats.activeAssignments}</h2>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100 border-start border-warning border-4">
            <div className="d-flex align-items-center">
              <div className="p-3 rounded-circle bg-warning bg-opacity-10 text-warning me-3 fs-4">
                📥
              </div>
              <div>
                <small
                  className="text-muted fw-bold d-block"
                  style={{ letterSpacing: "1px" }}
                >
                  BEKLEYEN TALEP
                </small>
                <h2 className="fw-bolder m-0">{stats.pendingRequests}</h2>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100 border-start border-secondary border-4">
            <div className="d-flex align-items-center">
              <div className="p-3 rounded-circle bg-secondary bg-opacity-10 text-secondary me-3 fs-4">
                🗄️
              </div>
              <div>
                <small
                  className="text-muted fw-bold d-block"
                  style={{ letterSpacing: "1px" }}
                >
                  TİF HAREKETİ
                </small>
                <h2 className="fw-bolder m-0">{stats.totalLogs}</h2>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* GRAFİKLER */}
      <div className="row g-4">
        {/* Çizgi Grafik */}
        <div className="col-md-8">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <h5 className="fw-bold mb-4 text-dark">
              Aylık İşlem Hacmi (Trend)
            </h5>
            <div style={{ width: "100%", height: 300 }}>
              <ResponsiveContainer>
                <LineChart
                  data={lineData}
                  margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e0e0e0"
                  />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ stroke: "#0f4c5c", strokeWidth: 2 }} />
                  <Line
                    type="monotone"
                    dataKey="islem"
                    stroke="#0f4c5c"
                    strokeWidth={4}
                    dot={{ r: 6, fill: "#0f4c5c" }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Pasta Grafik */}
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100 d-flex flex-column align-items-center">
            <h5 className="fw-bold mb-4 align-self-start text-dark">
              Stok Doluluk Oranı
            </h5>
            <div style={{ width: "100%", height: 250 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 text-center">
              <span className="fw-bolder fs-3 text-info">
                %
                {stats.totalProducts > 0
                  ? Math.round(
                      (stats.activeAssignments / stats.totalProducts) * 100,
                    )
                  : 0}
              </span>
              <p className="text-muted small m-0">Zimmetlenmiş Ürün Yüzdesi</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
