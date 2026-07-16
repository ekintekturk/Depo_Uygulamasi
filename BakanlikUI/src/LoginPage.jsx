import { jwtDecode } from "jwt-decode";
import toast from "react-hot-toast";
import { useState } from "react";

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // CV inceleyenler icin: role tiklayinca bilgileri otomatik doldurur
  const handleDemoFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);

    //Backenddeki login endpointine istek atıyoruz
    fetch("/api/Auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
      .then((res) => {
        //şifre yanlış ise backend 401 döner
        if (!res.ok) {
          setLoading(false); // hata verirse kilidi aç
          throw new Error("Gririş başarısız! E-posta veya şifre hatalı!");
        }
        return res.json();
      })
      .then((data) => {
        // tokeni cuzdana (localstorage) koyuyoruz
        localStorage.setItem("token", data.token);
        //token süresi
        localStorage.setItem("expiration", data.expiration);
        //tokeni açıp rolü cüzdana ekliyoruz
        const decodedToken = jwtDecode(data.token);
        const userRole =
          decodedToken[
            "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
          ] ||
          decodedToken.role ||
          "User";

        localStorage.setItem("userRole", userRole); // rolü de ekliyoruz cüzdana

        // Token'daki ad-soyad bilgisini de saklayalim (ust barda gosterecegiz)
        const userName =
          decodedToken[
            "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"
          ] ||
          decodedToken.name ||
          "";
        localStorage.setItem("userName", userName);

        toast.success("Giriş başarılı! Hoşgeldiniz.");
        onLogin(); // app.jsx kapıyı aç
      })
      .catch((err) => {
        toast.error(err.message);
        setLoading(false); // hata varsa kilidi aç
      });
  };

  return (
    <div className="container-fluid vh-100 p-0 d-flex">
      {/* SOL TARAF: BEYAZ VE FERAH GİRİŞ EKRANI */}
      <div className="col-12 col-md-5 d-flex flex-column justify-content-center align-items-center bg-white">
        <div className="w-75" style={{ maxWidth: "400px" }}>
          <div className="text-center mb-5">
            <h2 className="fw-bolder text-dark mb-2">Sisteme Giriş</h2>
            <p className="text-muted">
              Bakanlık Depo ve Zimmet Yönetim Sistemi
            </p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="mb-4">
              <label className="form-label fw-bold text-secondary small">
                E-posta veya Kullanıcı Adı
              </label>
              <input
                type="text"
                className="form-control form-control-lg bg-light border-0"
                placeholder="E-posta adresinizi girin"
                value={email} // DÜZELTİLDİ: username yerine email
                onChange={(e) => setEmail(e.target.value)} // DÜZELTİLDİ
                required
              />
            </div>

            <div className="mb-5">
              <label className="form-label fw-bold text-secondary small">
                Şifre
              </label>
              <input
                type="password"
                className="form-control form-control-lg bg-light border-0"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-lg w-100 fw-bold text-white shadow-sm"
              style={{ backgroundColor: "#0f4c5c" }}
              disabled={loading}
            >
              {loading ? "Giriş Yapılıyor..." : "Giriş Yap"}
            </button>
          </form>

          {/* PORTFOLYO INCELEMESI ICIN DEMO HESAPLAR */}
          <div className="border-top pt-4 mt-4 text-center">
            <p className="small text-muted fw-bold mb-3">
              Portfolyo İncelemesi İçin Hızlı Giriş
            </p>
            <div className="d-flex justify-content-center gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-danger fw-bold"
                onClick={() => handleDemoFill("admin@depo.com", "Admin123!")}
              >
                Admin
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary fw-bold"
                onClick={() => handleDemoFill("amir@depo.com", "Amir123!")}
              >
                Amir
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-success fw-bold"
                onClick={() =>
                  handleDemoFill("personel@depo.com", "Personel123!")
                }
              >
                Personel
              </button>
            </div>
            <p className="text-muted mt-3 mb-0" style={{ fontSize: "0.75rem" }}>
              Rol butonuna tıklayın, bilgiler otomatik dolsun, sonra Giriş
              Yap'a basın.
            </p>
          </div>

          <div className="text-center mt-4">
            <small className="text-muted">
              Depo & Zimmet Yönetim Sistemi — Portfolyo Demo © 2026
            </small>
          </div>
        </div>
      </div>

      {/* SAĞ TARAF: KURUMSAL GÖRSEL VE MESAJ (Mobil ekranda gizlenir) */}
      <div
        className="col-md-7 d-none d-md-flex flex-column justify-content-center align-items-center text-white"
        style={{ backgroundColor: "#0f4c5c" }}
      >
        <div className="text-center px-5">
          <h1 className="fw-bolder mb-4 display-5">Tüm Envanter Tek Ekranda</h1>
          <p className="lead fw-normal text-white-50 px-5">
            Kurum içindeki demirbaşlarınızı, personel zimmetlerini ve stok
            hareketlerini güvenli ve şeffaf bir şekilde yönetin.
          </p>

          {/* Sahte bir istatistik kartı görseli (Süsleme amaçlı) */}
          <div className="mt-5 p-4 bg-white bg-opacity-10 rounded-4 shadow-lg border border-light border-opacity-25 w-75 mx-auto">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-bold fs-5">Haftalık Rapor</span>
              <span className="badge bg-success bg-opacity-25 text-light">
                Güncel
              </span>
            </div>
            <div className="progress mt-2" style={{ height: "8px" }}>
              <div
                className="progress-bar bg-info"
                style={{ width: "75%" }}
              ></div>
            </div>
            <div className="d-flex justify-content-between mt-2 small text-white-50">
              <span>Zimmet Oranı</span>
              <span>%75</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
