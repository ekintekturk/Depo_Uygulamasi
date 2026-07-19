import { useState } from "react";
import toast from "react-hot-toast";
import { useDil } from "../ceviri.jsx";

function ProfilePage() {
  const { t } = useDil();
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    newPasswordAgain: "",
  });
  const [loading, setLoading] = useState(false);

  const userName = localStorage.getItem("userName") || t("Kullanıcı");
  const role = localStorage.getItem("userRole") || "User";
  const rolText =
    role === "Admin"
      ? t("Yönetici")
      : role === "Supervisor"
        ? t("Amir")
        : t("Personel");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.newPassword !== form.newPasswordAgain) {
      toast.error(t("Yeni şifreler birbiriyle uyuşmuyor!"));
      return;
    }
    setLoading(true);
    fetch("/api/Auth/changepassword", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      }),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          toast.success(result.message);
          setForm({
            currentPassword: "",
            newPassword: "",
            newPasswordAgain: "",
          });
        } else {
          toast.error(t("Hata: ") + (result.message || "İşlem başarısız."));
        }
      })
      .catch(() => toast.error(t("Şifre değiştirilirken bir hata oluştu.")))
      .finally(() => setLoading(false));
  };

  return (
    <div>
      <h3 className="text-dark border-bottom pb-2 mb-4">
        <i className="bi bi-person-gear me-2"></i>
        {t("Hesabım")}
      </h3>

      <div className="row g-4">
        <div className="col-md-4">
          <div className="card stat-card shadow-sm h-100">
            <div className="card-body text-center py-4">
              <div
                className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{
                  width: 72,
                  height: 72,
                  backgroundColor: "var(--marka)",
                  color: "#fff",
                  fontSize: "1.6rem",
                  fontWeight: 600,
                }}
              >
                {userName
                  .split(" ")
                  .map((k) => k[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <h5 className="fw-bold mb-1">{userName}</h5>
              <span
                className="badge"
                style={{
                  backgroundColor: "var(--marka-acik)",
                  color: "var(--marka)",
                }}
              >
                {rolText}
              </span>
            </div>
          </div>
        </div>

        <div className="col-md-8">
          <div className="card stat-card shadow-sm h-100">
            <div className="card-body">
              <h5 className="fw-bold mb-3">
                <i className="bi bi-key me-2"></i>
                {t("Şifre Değiştir")}
              </h5>
              <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-bold text-secondary">
                    {t("Mevcut Şifre")}
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={form.currentPassword}
                    onChange={(e) =>
                      setForm({ ...form, currentPassword: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-secondary">
                    {t("Yeni Şifre")}
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    minLength={6}
                    value={form.newPassword}
                    onChange={(e) =>
                      setForm({ ...form, newPassword: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-secondary">
                    {t("Yeni Şifre (Tekrar)")}
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    minLength={6}
                    value={form.newPasswordAgain}
                    onChange={(e) =>
                      setForm({ ...form, newPasswordAgain: e.target.value })
                    }
                  />
                </div>
                <div className="col-12 text-end">
                  <button
                    type="submit"
                    className="btn btn-primary px-4"
                    disabled={loading}
                  >
                    {loading ? t("Kaydediliyor...") : t("Şifreyi Güncelle")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
