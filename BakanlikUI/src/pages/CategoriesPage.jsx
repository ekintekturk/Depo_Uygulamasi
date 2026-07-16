import { useState, useEffect } from "react";
import toast from "react-hot-toast";

function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "" });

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
          toast.error("Hata: " + result.message);
        }
      })
      .catch(() => toast.error("Kategori eklenirken bir hata oluştu."));
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-4">
        <h3 className="text-dark m-0">
          <i className="bi bi-tags me-2"></i>Kategori Yönetimi
        </h3>
        <button
          className={`btn ${showForm ? "btn-outline-danger" : "btn-primary"}`}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "İptal" : "+ Yeni Kategori"}
        </button>
      </div>

      {showForm && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">
                  Kategori Adı
                </label>
                <input
                  className="form-control"
                  placeholder="Örn: Bilgi İşlem Donanımı"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-secondary">
                  Açıklama
                </label>
                <input
                  className="form-control"
                  placeholder="Kısa açıklama (opsiyonel)"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>
              <div className="col-md-2 d-flex align-items-end">
                <button type="submit" className="btn btn-primary w-100">
                  Kaydet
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
                  <th>Kategori Adı</th>
                  <th>Açıklama</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c, i) => (
                  <tr key={c.id}>
                    <td className="ps-3 text-muted">{i + 1}</td>
                    <td className="fw-semibold">{c.name}</td>
                    <td className="text-muted">{c.description || "-"}</td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan="3" className="text-center py-4 text-muted">
                      Henüz kategori tanımlanmamış. İlk kategoriyi yukarıdan
                      ekleyebilirsiniz.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default CategoriesPage;
