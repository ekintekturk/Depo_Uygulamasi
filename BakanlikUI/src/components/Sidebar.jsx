import { Link, useLocation } from "react-router-dom";
import { useDil } from "../ceviri.jsx";

// Not: Cikis ve Hesabim artik ust bardaki HesapMenusu'nde (Amazon tarzi acilir kutu).
// Boylece kenar menusunun dibinde sabit blok kalmadi; menu dogal akiyor.
function Sidebar({ userRole, onNavigate }) {
  const location = useLocation();
  const { t } = useDil();

  // Tek yerden yonetilen menu linki: aktifse .aktif sinifi (index.css)
  const MenuLink = ({ to, icon, children }) => (
    <li className="nav-item">
      <Link
        to={to}
        className={`nav-link side-link ${location.pathname === to ? "aktif" : ""}`}
        onClick={onNavigate}
      >
        <i className={`bi ${icon}`}></i> {children}
      </Link>
    </li>
  );

  return (
    <div
      className="d-flex flex-column flex-shrink-0 p-3 bg-white vh-100 border-end"
      style={{ width: "270px" }}
    >
      {/* MARKA */}
      <div className="d-flex align-items-center gap-2 px-2 pb-3 border-bottom">
        <i
          className="bi bi-box-seam-fill fs-3"
          style={{ color: "var(--marka)" }}
        ></i>
        <div>
          <div className="fw-bold lh-1" style={{ color: "var(--marka)" }}>
            {t("Depo & Zimmet")}
          </div>
          <small className="text-secondary">{t("Yönetim Sistemi")}</small>
        </div>
      </div>

      {/* Cok kisa pencerede bu liste kendi icinde kayar (altta sabit blok yok) */}
      <ul className="nav nav-pills flex-column gap-1 mt-3 menu-kaydir flex-grow-1">
        <MenuLink to="/dashboard" icon="bi-speedometer2">
          {t("Gösterge Paneli")}
        </MenuLink>
        <MenuLink to="/" icon="bi-box-seam">
          {t("Ürünler ve Stok")}
        </MenuLink>
        <MenuLink to="/my-assignments" icon="bi-shield-check">
          {t("Zimmetlerim")}
        </MenuLink>
        <MenuLink to="/my-requests" icon="bi-send">
          {t("Taleplerim")}
        </MenuLink>

        {(userRole === "Admin" || userRole === "Supervisor") && (
          <>
            <span className="side-label">{t("Yönetim Paneli")}</span>
            <MenuLink to="/requests" icon="bi-inbox">
              {t("Talep Yönetimi")}
            </MenuLink>
            <MenuLink to="/all-assignments" icon="bi-building">
              {t("Kurum Zimmetleri")}
            </MenuLink>
            <MenuLink to="/logs" icon="bi-archive">
              {t("TİF İşlem Geçmişi")}
            </MenuLink>
            {userRole === "Admin" && (
              <>
                <MenuLink to="/categories" icon="bi-tags">
                  {t("Kategoriler")}
                </MenuLink>
                <MenuLink to="/personnel" icon="bi-people">
                  {t("Personel")}
                </MenuLink>
              </>
            )}
          </>
        )}
      </ul>
    </div>
  );
}

export default Sidebar;
