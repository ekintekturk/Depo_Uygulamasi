import { useState, useEffect } from "react";
import toast from "react-hot-toast";

function PersonnelPage() {
  const [personnel, setPersonnel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "User",
    supervisorId: "",
  });

  const fetchPersonnel = () => {
    fetch("/api/Users/getall")
      .then((res) => (res.ok ? res.json() : null))
      .then((result) => {
        if (result && result.success) setPersonnel(result.data);
      })
      .catch((err) => console.error("Personel listesi alınamadı:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPersonnel();
  }, []);

  const personelAdi = (id) =>
    personnel.find((p) => p.id === id)?.fullName || "-";

  // Amir secilebilecekler: Supervisor veya Admin rolundekiler
  const amirAdaylari = personnel.filter(
    (p) => p.role === "Supervisor" || p.role === "Admin",
  );

  const rolRozeti = (rol) => {
    if (rol === "Admin") return <span className="badge bg-danger">Admin</span>;
    if (rol === "Supervisor")
      return <span className="badge bg-primary">Amir</span>;
    return <span className="badge bg-secondary">Personel</span>;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      supervisorId: formData.supervisorId
        ? parseInt(formData.supervisorId, 10)
        : null,
    };
    fetch("/api/Users/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          setFormData({
            fullName: "",
            email: "",
            password: "",
            role: "User",
            supervisorId: "",
          });
          setShowForm(false);
          fetchPersonnel();
        } else {
          toast.error("Hata: " + result.message);
        }
      })
      .catch(() => toast.error("Personel eklenirken bir hata oluştu."));
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-4">
        <h3 className="text-dark m-0">
          <i className="bi bi-people me-2"></i>Personel Yönetimi
        </h3>
        <button
          className={`btn ${showForm ? "btn-outline-danger" : "btn-primary"}`}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "İptal" : "+ Yeni Personel"}
        </button>
      </div>

      {showForm && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">
                  Ad Soyad
                </label>
                <input
                  className="form-control"
                  placeholder="Ayşe Yıldız"
                  required
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">
                  Kurum E-postası
                </label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="ayse.yildiz@depo.com"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">
                  Geçici Şifre
                </label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="En az 6 karakter"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">
                  Rol
                </label>
                <select
                  className="form-select"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                >
                  <option value="User">Personel</option>
                  <option value="Supervisor">Amir</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">
                  Bağlı Olduğu Amir
                </label>
                <select
                  className="form-select"
                  value={formData.supervisorId}
                  onChange={(e) =>
                    setFormData({ ...formData, supervisorId: e.target.value })
                  }
                >
                  <option value="">Amiri yok</option>
                  {amirAdaylari.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} ({p.role === "Admin" ? "Admin" : "Amir"})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4 d-flex align-items-end">
                <button type="submit" className="btn btn-primary w-100">
                  <i className="bi bi-person-plus me-1"></i>Personeli Oluştur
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
                  <th className="ps-3">Ad Soyad</th>
                  <th>E-posta</th>
                  <th>Rol</th>
                  <th>Bağlı Olduğu Amir</th>
                  <th>Durum</th>
                </tr>
              </thead>
              <tbody>
                {personnel.map((p) => (
                  <tr key={p.id}>
                    <td className="ps-3 fw-semibold">{p.fullName}</td>
                    <td className="text-muted">{p.email}</td>
                    <td>{rolRozeti(p.role)}</td>
                    <td className="text-muted">
                      {p.supervisorId ? personelAdi(p.supervisorId) : "-"}
                    </td>
                    <td>
                      {p.status ? (
                        <span className="badge bg-success">Aktif</span>
                      ) : (
                        <span className="badge bg-secondary">Pasif</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default PersonnelPage;
