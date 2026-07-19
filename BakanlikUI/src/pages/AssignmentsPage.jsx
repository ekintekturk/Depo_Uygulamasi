import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import OnayModal from "../components/OnayModal";
import { useDil } from "../ceviri.jsx";

function AssignmentsPage({ userRole }) {
  const { t, yerel } = useDil();
  const [assignments, setAssignments] = useState([]);
  const [products, setProducts] = useState([]);
  const [onay, setOnay] = useState(null); // iade onay modali

  const urunAdi = (id) =>
    products.find((p) => p.id === id)?.name || `Ürün #${id}`;
  const fetchMyAssignments = () => {
    const token = localStorage.getItem("token");
    fetch("/api/Assignments/getmyassignments", {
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
        if (result && result.success) setAssignments(result.data);
      })
      .catch((err) => console.error("Zimmetler getirilemedi:", err));
  };
  useEffect(() => {
    fetchMyAssignments();
    // Urun adlarini gostermek icin (toleransli)
    fetch("/api/Products/getall")
      .then((res) => (res.ok ? res.json() : null))
      .then((result) => {
        if (result && result.success) setProducts(result.data);
      })
      .catch(() => {});
  }, []);

  const handleReturn = (assignmentId) => {
    const token = localStorage.getItem("token");
    fetch(
      `/api/Assignments/return?assignmentId=${assignmentId}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      },
    )
      .then(async (res) => {
        if (!res.ok) {
          const errText = await res.text();
          toast.error("Hata " + errText);
          return null;
        }
        return res.json();
      })
      .then((result) => {
        if (result && result.success) {
          toast.success(result.message);
          fetchMyAssignments(); // İADE başarılıysa listeyi yenile
        }
      })
      .catch((err) => console.error("İade işlemi sırasında hata:", err));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(yerel, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div>
      <h3 className="text-dark border-bottom pb-2 mb-4">
        <i className="bi bi-shield-check me-2"></i>
        {t("Üzerimdeki Zimmetler")}
      </h3>

      <div className="card shadow-sm border-info">
        <div className="card-header bg-info text-dark fw-bold">
          {t("Demirbaş Listesi")}
        </div>
        <div className="card-body p-0">
          <div className="table-responsive"><table className="table table-hover mb-0 text-center align-middle">
            <thead className="table-light">
              <tr>
                <th>{t("Zimmet ID")}</th>
                <th>{t("Demirbaş")}</th>
                <th>{t("Seri Numarası")}</th>
                <th>{t("Zimmet Tarihi")}</th>
                <th>{t("Durum")}</th>
                <th>{t("İşlem")}</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((a) => (
                <tr key={a.id}>
                  <td>#{a.id}</td>
                  <td className="fw-semibold">{urunAdi(a.productId)}</td>
                  <td>
                    <span className="text-muted">
                      {a.serialNumber || t("Yok")}
                    </span>
                  </td>
                  <td>{formatDate(a.assignedDate)}</td>
                  <td>
                    {a.isActive ? (
                      <span className="badge bg-success">
                        {t("Üzerimde Aktif")}
                      </span>
                    ) : (
                      <span className="badge bg-secondary">
                        {t("İade Edildi")}
                      </span>
                    )}
                  </td>
                  <td>
                    {/* EĞER ZİMMET AKTİFSE İADE BUTONUNU GÖSTER */}
                    {a.isActive ? (
                      <button
                        onClick={() =>
                          setOnay({
                            baslik: t("Depoya İade Et"),
                            mesaj: `"${urunAdi(a.productId)}" ${t("üzerinizden düşülüp depo stoğuna geri eklenecek.")}`,
                            buton: t("İade Et"),
                            renk: "danger",
                            ikon: "bi-arrow-return-left",
                            aksiyon: () => handleReturn(a.id),
                          })
                        }
                        className="btn btn-sm btn-outline-danger fw-bold"
                      >
                        <i className="bi bi-arrow-return-left me-1"></i>
                        {t("İade Et")}
                      </button>
                    ) : (
                      <span className="text-muted small">
                        {formatDate(a.returnDate)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {assignments.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    {t("Üzerinize kayıtlı herhangi bir zimmet bulunmuyor.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table></div>
        </div>
      </div>

      <OnayModal ayar={onay} onKapat={() => setOnay(null)} />
    </div>
  );
}

export default AssignmentsPage;
