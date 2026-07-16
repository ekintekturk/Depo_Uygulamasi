import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";

function RequestsPage({ userRole }) {
  const [requests, setRequests] = useState([]);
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
    if (
      !window.confirm("Bu talebi onaylamak ve stoktan düşmek istiyor musunuz?")
    )
      return;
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

  const handleReject = (id) => {
    const reason = window.prompt("Reddetme sebebini yazınız:");
    if (!reason) return;
    const token = localStorage.getItem("token");
    fetch(
      `/api/StockRequests/reject?id=${id}&reason=${encodeURIComponent(reason)}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      },
    )
      .then((res) => res.json())
      .then((result) => {
        if (result.success) toast.success(result.message);
        else toast.error("Hata: " + result.message);
        if (result.success) fetchRequests();
      });
  };

  const handleForward = (id) => {
    if (!window.confirm("Admine sevk etmek istiyor musunuz?")) return;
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
      <h3 className="text-dark border-bottom pb-2 mb-4"><i className="bi bi-inbox me-2"></i>Talep Yönetimi</h3>
      <div className="card shadow-sm border-warning">
        <div className="card-header bg-warning text-dark fw-bold">
          Bekleyen / İşlem Görmüş Talepler
        </div>
        <div className="table-responsive"><table className="table table-hover mb-0">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Miktar Bilgisi</th>
              <th>Gerekçe</th>
              <th>Durum</th>
              <th>İşlem</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id}>
                <td>#{req.id}</td>
                <td>
                  <span className="fw-semibold">
                    {urunAdi(req.productId)}
                  </span>{" "}
                  <br />
                  <small className="text-danger fw-bold">
                    {req.quantity} Adet İsteniyor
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
                    <span className="badge bg-secondary">Amir Bekliyor</span>
                  )}
                  {req.status === 2 && (
                    <span className="badge bg-info text-dark">
                      Admin Bekliyor
                    </span>
                  )}
                  {req.status === 1 && (
                    <span className="badge bg-success">Onaylandı</span>
                  )}
                  {req.status === -1 && (
                    <span className="badge bg-danger">Reddedildi</span>
                  )}
                </td>
                <td>
                  {req.status === 0 && userRole === "Supervisor" && (
                    <div className="btn-group">
                      <button
                        onClick={() => handleForward(req.id)}
                        className="btn btn-sm btn-info"
                      >
                        Sevk Et
                      </button>
                      <button
                        onClick={() => handleReject(req.id)}
                        className="btn btn-sm btn-danger"
                      >
                        Reddet
                      </button>
                    </div>
                  )}
                  {req.status === 2 && userRole === "Admin" && (
                    <div className="btn-group">
                      <button
                        onClick={() => handleApprove(req.id)}
                        className="btn btn-sm btn-success"
                      >
                        Onayla
                      </button>
                      <button
                        onClick={() => handleReject(req.id)}
                        className="btn btn-sm btn-danger"
                      >
                        Reddet
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {requests.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center text-muted">
                  Bekleyen talep yok.
                </td>
              </tr>
            )}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}
export default RequestsPage;
