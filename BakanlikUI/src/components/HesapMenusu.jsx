import { useState } from "react";
import { Link } from "react-router-dom";
import { useDil } from "../ceviri.jsx";

// Ust bar sag koseki hesap kutusu (Amazon/GitHub tarzi acilir menu).
// Cikis ve Hesabim buraya tasindi; boylece kenar menusunun dibinde
// sabit blok kalmadi ve kisa pencerede kaybolma sorunu kokten cozuldu.
function HesapMenusu({ role, onLogout }) {
  const { t } = useDil();
  const [acik, setAcik] = useState(false);

  const userName = localStorage.getItem("userName") || t("Kullanıcı");
  const rolText =
    role === "Admin"
      ? t("Yönetici")
      : role === "Supervisor"
        ? t("Amir")
        : t("Personel");
  const basHarfler = userName
    .split(" ")
    .map((k) => k[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="hesap-sarmal">
      <button
        className="hesap-btn"
        onClick={() => setAcik((a) => !a)}
        aria-expanded={acik}
      >
        <span className="hesap-avatar">{basHarfler}</span>
        <span className="hesap-ad d-none d-sm-flex">
          <span className="hesap-ad-isim">{userName}</span>
          <span className="hesap-ad-rol">{rolText}</span>
        </span>
        <i className={`bi bi-chevron-${acik ? "up" : "down"} small`}></i>
      </button>

      {acik && (
        <>
          {/* Disari tiklayinca kapanmasi icin seffaf perde */}
          <div className="hesap-perde" onClick={() => setAcik(false)}></div>
          <div className="hesap-kutu shadow">
            <div className="hesap-kutu-bas">
              <div className="fw-bold text-truncate">{userName}</div>
              <small className="text-muted">{rolText}</small>
            </div>
            <Link
              to="/profile"
              className="hesap-oge"
              onClick={() => setAcik(false)}
            >
              <i className="bi bi-person-gear"></i> {t("Hesabım")}
            </Link>
            <button
              className="hesap-oge text-danger"
              onClick={() => {
                setAcik(false);
                onLogout();
              }}
            >
              <i className="bi bi-box-arrow-right"></i> {t("Çıkış Yap")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default HesapMenusu;
