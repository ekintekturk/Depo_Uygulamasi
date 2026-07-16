import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";

function AllAssignmentsPage({ userRole }) {
  const [allAssignments, setAllAssignments] = useState([]);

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
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("tr-TR", {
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
      toast.error("Dışa aktarılacak veri bulunamadı");
      return;
    }
    // excelin en üstündeki başlıklar
    const headers = [
      "Zimmet ID",
      "Personel ID",
      "Ürün Kodu",
      "Seri No",
      "Verilis Tarihi",
      "Iade Tarihi",
      "Durum",
    ];
    const rows = allAssignments.map((a) => [
      a.id,
      a.userId,
      a.productId,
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

  return (
    <div>
      <h3 className="text-dark border-bottom pb-2 mb-4">
        🏢 Tüm Kurum Zimmetleri
      </h3>

      <div className="card shadow-sm border-warning">
        <div className="card-header bg-warning text-dark fw-bold d-flex justify-content-between align-items-center">
          <span>Genel Demirbaş Takip Tablosu</span>
          <button
            onClick={handleExport}
            className="btn btn-sm btn-success fw-bold shadow-sm"
          >
            📊 Excel (CSV) Olarak İndir
          </button>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive"><table className="table table-hover table-striped mb-0 text-center align-middle">
            <thead className="table-light">
              <tr>
                <th>Zimmet ID</th>
                <th>Personel ID</th>
                <th>Ürün Kodu</th>
                <th>Seri No</th>
                <th>Veriliş Tarihi</th>
                <th>İade Tarihi</th>
                <th>Durum</th>
              </tr>
            </thead>
            <tbody>
              {allAssignments.map((a) => (
                <tr key={a.id}>
                  <td>#{a.id}</td>
                  <td>
                    <span className="badge bg-primary fs-6">
                      Personel: {a.userId}
                    </span>
                  </td>
                  <td className="fw-bold">{a.productId}</td>
                  <td>
                    <span className="text-muted">
                      {a.serialNumber || "Yok"}
                    </span>
                  </td>
                  <td className="small">{formatDate(a.assignedDate)}</td>
                  <td className="small">{formatDate(a.returnDate)}</td>
                  <td>
                    {a.isActive ? (
                      <span className="badge bg-success">
                        Aktif (Kullanımda)
                      </span>
                    ) : (
                      <span className="badge bg-secondary">İade Edildi</span>
                    )}
                  </td>
                </tr>
              ))}
              {allAssignments.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center text-muted py-4">
                    Sistemde kayıtlı hiçbir zimmet bulunmuyor.
                  </td>
                </tr>
              )}
            </tbody>
          </table></div>
        </div>
      </div>
    </div>
  );
} // DÜZELTME: Fonksiyon en sonunda, tüm kodları kapsayacak şekilde kapatıldı!

export default AllAssignmentsPage;
