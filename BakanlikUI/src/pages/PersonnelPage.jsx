import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Sayfalama, { dilimle } from "../components/Sayfalama";
import { useDil } from "../ceviri.jsx";

function PersonnelPage() {
  const { t } = useDil();
  const [personnel, setPersonnel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null); // duzenleme modali
  const [sifreModal, setSifreModal] = useState(null); // sifre sifirlama modali
  const [yeniSifre, setYeniSifre] = useState("");
  const [sayfa, setSayfa] = useState(1);
  const BOYUT = 10;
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
      return <span className="badge bg-primary">{t("Amir")}</span>;
    return <span className="badge bg-secondary">{t("Personel")}</span>;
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
          toast.error(t("Hata: ") + result.message);
        }
      })
      .catch(() => toast.error(t("Personel eklenirken bir hata oluştu.")));
  };

  // Personel duzenleme: ad, rol, amir, aktif/pasif
  // (pasiflestirilen hesap giris yapamaz — isten ayrilan personel icin)
  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    fetch("/api/Users/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editData.id,
        fullName: editData.fullName,
        role: editData.role,
        supervisorId: editData.supervisorId
          ? parseInt(editData.supervisorId, 10)
          : null,
        status: editData.status,
      }),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          setEditData(null);
          fetchPersonnel();
        } else {
          toast.error(t("Hata: ") + result.message);
        }
      })
      .catch(() => toast.error(t("Personel güncellenirken bir hata oluştu.")));
  };

  // Sifresini unutan personele yeni gecici sifre belirleme (yalnizca Admin).
  // Personel sonra Hesabim > Sifre Degistir ile kendi sifresini secer.
  const handleSifreSifirla = (e) => {
    e.preventDefault();
    fetch("/api/Users/resetpassword", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: sifreModal.id, newPassword: yeniSifre }),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          setSifreModal(null);
          setYeniSifre("");
        } else {
          toast.error(t("Hata: ") + result.message);
        }
      })
      .catch(() => toast.error(t("Şifre sıfırlanırken bir hata oluştu.")));
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-4">
        <h3 className="text-dark m-0">
          <i className="bi bi-people me-2"></i>
          {t("Personel Yönetimi")}
        </h3>
        <button
          className={`btn ${showForm ? "btn-outline-danger" : "btn-primary"}`}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? t("İptal") : t("+ Yeni Personel")}
        </button>
      </div>

      {showForm && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">
                  {t("Ad Soyad")}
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
                  {t("Kurum E-postası")}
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
                  {t("Geçici Şifre")}
                </label>
                <input
                  type="password"
                  className="form-control"
                  placeholder={t("En az 6 karakter")}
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
                  {t("Rol")}
                </label>
                <select
                  className="form-select"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                >
                  <option value="User">{t("Personel")}</option>
                  <option value="Supervisor">{t("Amir")}</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-secondary">
                  {t("Bağlı Olduğu Amir")}
                </label>
                <select
                  className="form-select"
                  value={formData.supervisorId}
                  onChange={(e) =>
                    setFormData({ ...formData, supervisorId: e.target.value })
                  }
                >
                  <option value="">{t("Amiri yok")}</option>
                  {amirAdaylari.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} ({p.role === "Admin" ? "Admin" : t("Amir")})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4 d-flex align-items-end">
                <button type="submit" className="btn btn-primary w-100">
                  <i className="bi bi-person-plus me-1"></i>
                  {t("Personeli Oluştur")}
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
                  <th className="ps-3">{t("Ad Soyad")}</th>
                  <th>{t("E-posta")}</th>
                  <th>{t("Rol")}</th>
                  <th>{t("Bağlı Olduğu Amir")}</th>
                  <th>{t("Durum")}</th>
                  <th>{t("İşlem")}</th>
                </tr>
              </thead>
              <tbody>
                {dilimle(personnel, sayfa, BOYUT).map((p) => (
                  <tr key={p.id} className={p.status ? "" : "table-light"}>
                    <td className="ps-3 fw-semibold">{p.fullName}</td>
                    <td className="text-muted">{p.email}</td>
                    <td>{rolRozeti(p.role)}</td>
                    <td className="text-muted">
                      {p.supervisorId ? personelAdi(p.supervisorId) : "-"}
                    </td>
                    <td>
                      {p.status ? (
                        <span className="badge bg-success">{t("Aktif")}</span>
                      ) : (
                        <span className="badge bg-secondary">{t("Pasif")}</span>
                      )}
                    </td>
                    <td>
                      <div className="btn-group">
                        <button
                          onClick={() =>
                            setEditData({
                              ...p,
                              supervisorId: p.supervisorId || "",
                            })
                          }
                          className="btn btn-sm btn-outline-primary"
                          title={t("Düzenle")}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          onClick={() => {
                            setYeniSifre("");
                            setSifreModal(p);
                          }}
                          className="btn btn-sm btn-outline-warning"
                          title={t("Şifre sıfırla (yeni geçici şifre belirle)")}
                        >
                          <i className="bi bi-key"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Sayfalama
            toplam={personnel.length}
            sayfa={sayfa}
            boyut={BOYUT}
            onSayfa={setSayfa}
          />
        </div>
      )}

      {/* SIFRE SIFIRLAMA MODALI */}
      {sifreModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
          onClick={() => setSifreModal(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-key text-warning me-2"></i>
                  {t("Şifre Sıfırla")} — {sifreModal.fullName}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSifreModal(null)}
                ></button>
              </div>
              <form onSubmit={handleSifreSifirla}>
                <div className="modal-body">
                  <p className="text-muted small">
                    {t(
                      'Şifresini unutan personel için yeni bir geçici şifre belirleyin. Personel giriş yaptıktan sonra "Hesabım" sayfasından kendi şifresini seçmelidir.',
                    )}
                  </p>
                  <label className="form-label small fw-bold text-secondary">
                    {t("Yeni Geçici Şifre")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder={t("En az 6 karakter")}
                    required
                    minLength={6}
                    value={yeniSifre}
                    onChange={(e) => setYeniSifre(e.target.value)}
                  />
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setSifreModal(null)}
                  >
                    {t("Vazgeç")}
                  </button>
                  <button type="submit" className="btn btn-warning">
                    <i className="bi bi-key me-1"></i>
                    {t("Şifreyi Sıfırla")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* PERSONEL DUZENLEME MODALI */}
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
                  <i className="bi bi-person-gear me-2"></i>
                  {t("Personeli Düzenle")} — {editData.email}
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
                    {t("Ad Soyad")}
                  </label>
                  <input
                    className="form-control mb-2"
                    required
                    minLength={3}
                    value={editData.fullName}
                    onChange={(e) =>
                      setEditData({ ...editData, fullName: e.target.value })
                    }
                  />
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label small fw-bold text-secondary">
                        {t("Rol")}
                      </label>
                      <select
                        className="form-select mb-2"
                        value={editData.role}
                        onChange={(e) =>
                          setEditData({ ...editData, role: e.target.value })
                        }
                      >
                        <option value="User">{t("Personel")}</option>
                        <option value="Supervisor">{t("Amir")}</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-bold text-secondary">
                        {t("Bağlı Olduğu Amir")}
                      </label>
                      <select
                        className="form-select mb-2"
                        value={editData.supervisorId}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            supervisorId: e.target.value,
                          })
                        }
                      >
                        <option value="">{t("Amiri yok")}</option>
                        {amirAdaylari
                          .filter((a) => a.id !== editData.id)
                          .map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.fullName} (
                              {a.role === "Admin" ? "Admin" : t("Amir")})
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                  <div className="form-check form-switch mt-2">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="personelAktif"
                      checked={editData.status}
                      onChange={(e) =>
                        setEditData({ ...editData, status: e.target.checked })
                      }
                    />
                    <label
                      className="form-check-label fw-bold"
                      htmlFor="personelAktif"
                    >
                      {t("Hesap aktif")}
                    </label>
                    <small className="text-muted d-block">
                      {t(
                        "Pasif hesap sisteme giriş yapamaz (işten ayrılan personel için).",
                      )}
                    </small>
                  </div>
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
    </div>
  );
}

export default PersonnelPage;
