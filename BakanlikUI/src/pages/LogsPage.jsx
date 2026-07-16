import React, { useState, useEffect } from "react";

function LogsPage() {
  const [logs, setLogs] = useState([]);

  const fetchLogs = () => {
    const token = localStorage.getItem("token");
    fetch("/api/StockMovements/getall", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        console.log("Sunucu Yanıt Kodu:", res.status); // Yanıt geliyor mu? (200 olması lazım)
        return res.json();
      })
      .then((result) => {
        console.log("Backend'den Gelen Ham Veri:", result); // Veri ne formatta geliyor?
        if (result && result.success) {
          setLogs(result.data);
        }
      })
      .catch((err) => console.error("Hata Oluştu:", err));
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("tr-TR", options);
  };

  return (
    <div>
      <h3 className="text-dark border-bottom pb-2 mb-4">
        <i className="bi bi-archive me-2"></i>TİF Sistem İşlem Geçmişi
      </h3>
      <div className="card shadow-sm border-secondary">
        <div className="card-header bg-secondary text-white fw-bold">
          Hareket Logları
        </div>
        <div
          className="table-responsive"
          style={{ maxHeight: "600px", overflowY: "auto" }}
        >
          <table className="table table-sm table-hover mb-0">
            <thead
              className="table-light"
              style={{ position: "sticky", top: 0, zIndex: 1 }}
            >
              <tr>
                <th>Tarih</th>
                <th>Tipi</th>
                <th>Ürün ID</th>
                <th>Miktar</th>
                <th>Açıklama</th>
              </tr>
            </thead>
            <tbody>
              {logs.length > 0 ? (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="text-muted small">
                      {formatDate(log.movementDate)}
                    </td>
                    <td>
                      <span
                        className={`badge ${log.movementType === "Çıkış" ? "bg-danger" : "bg-primary"}`}
                      >
                        {log.movementType}
                      </span>
                    </td>
                    <td>#{log.productId}</td>
                    <td>
                      <strong>{log.quantity}</strong>
                    </td>
                    <td className="small">{log.description}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-3">
                    Kayıt bulunamadı.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export default LogsPage;
