import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import OnayModal from "../components/OnayModal";
import { useDil } from "../ceviri.jsx";

function CategoriesPage() {
  const { t } = useDil();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [editData, setEditData] = useState(null); // duzenleme modali
  const [onay, setOnay] = useState(null); // silme onayi

  const fetchCategories = () => {
    fetch("/api/Categories/getall")
      .then((res) => (res.ok ? res.json() : null))
      .then((result) => {
        if (result && result.success) setCategories(result.data);
      })
      .catch((err) => console.error("Kategoriler getirilemedi:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch("/api/Categories/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          setFormData({ name: "", description: "" });
          setShowForm(false);
          fetchCategories();
        } else {
          toast.error(t("Hata: ") + result.message);
        }
      })
      .catch(() => toast.error(t("Kategori eklenirken bir hata oluştu.")));
  };

  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    fetch("/api/Categories/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editData),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          setEditData(null);
          fetchCategories();
        } else {
          toast.error(t("Hata: ") + result.message);
        }
      })
      .catch(() => toast.error(t("Kategori güncellenirken bir hata oluştu.")));
  };

  // Icinde urun olan kategoriyi backend zaten engeller; mesaji kullaniciya gosteririz
  const handleDelete = (id) => {
    fetch(`/api/Categories/delete?id=${id}`, { method: "POST" })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          fetchCategories();
        } else {
          toast.error(result.message);
        }
      })
      .catch(() => toast.error(t("Kategori silinirken bir hata oluştu.")));
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-4">
        <h3 className="text-dark m-0">
          <i className="bi bi-tags me-2"></i>
          {t("Kategori Yönetimi")}
        </h3>
        <button
          className={`btn ${showForm ? "btn-outline-danger" : "btn-primary"}`}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? t("İptal") : t("+ Yeni Kategori")}
        </button>
      </div>

      {showForm && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">
                  {t("Kategori Adı")}
                </label>
                <input
                  className="form-control"
                  placeholder={t("Örn: Bilgi İşlem Donanımı")}
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-secondary">
                  {t("Açıklama")}
                </label>
                <input
                  className="form-control"
                  placeholder={t("Kısa açıklama (opsiyonel)")}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>
              <div className="col-md-2 d-flex align-items-end">
                <button type="submit" className="btn btn-primary w-100">
                  {t("Kaydet")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center mt-5">
          <div
            className="spinner-border"
            style={{ color: "var(--marka)" }}
          ></div>
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th className="ps-3">#</th>
                  <th>{t("Kategori Adı")}</th>
                  <th>{t("Açıklama")}</th>
                  <th>{t("İşlem")}</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c, i) => (
                  <tr key={c.id}>
                    <td className="ps-3 text-muted">{i + 1}</td>
                    <td className="fw-semibold">{c.name}</td>
                    <td className="text-muted">{c.description || "-"}</td>
                    <td>
                      <div className="btn-group">
                        <button
                          onClick={() => setEditData({ ...c })}
                          className="btn btn-sm btn-outline-primary"
                          title={t("Düzenle")}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          onClick={() =>
                            setOnay({
                              baslik: t("Kategoriyi Sil"),
                              mesaj: `"${c.name}" ${t("silinecek. (İçinde ürün olan kategori silinemez.)")}`,
                              buton: t("Evet, Sil"),
                              ikon: "bi-trash",
                              aksiyon: () => handleDelete(c.id),
                            })
                          }
                          className="btn btn-sm btn-outline-danger"
                          title={t("Sil")}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center py-4 text-muted">
                      {t(
                        "Henüz kategori tanımlanmamış. İlk kategoriyi yukarıdan ekleyebilirsiniz.",
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* KATEGORI DUZENLEME MODALI */}
      {editData && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
          onClick={() => setEditData(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-pencil-square me-2"></i>
                  {t("Kategoriyi Düzenle")}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditData(null)}
                ></button>
              </div>
              <form onSubmit={handleUpdateSubmit}>
                <div className="modal-body">
                  <label className="form-label small fw-bold text-secondary">
                    {t("Kategori Adı")}
                  </label>
                  <input
                    className="form-control mb-2"
                    required
                    value={editData.name}
                    onChange={(e) =>
                      setEditData({ ...editData, name: e.target.value })
                    }
                  />
                  <label className="form-label small fw-bold text-secondary">
                    {t("Açıklama")}
                  </label>
                  <input
                    className="form-control"
                    value={editData.description || ""}
                    onChange={(e) =>
                      setEditData({ ...editData, description: e.target.value })
                    }
                  />
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setEditData(null)}
                  >
                    {t("Vazgeç")}
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {t("Değişiklikleri Kaydet")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <OnayModal ayar={onay} onKapat={() => setOnay(null)} />
    </div>
  );
}

export default CategoriesPage;
