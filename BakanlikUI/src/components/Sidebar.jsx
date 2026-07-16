import { Link, useLocation } from "react-router-dom";

function Sidebar({ userRole, onLogout, onNavigate }) {
  const location = useLocation();

  const roleLabels = {
    Admin: "Yönetici",
    Supervisor: "Amir",
    User: "Personel",
  };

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
            Depo & Zimmet
          </div>
          <small className="text-secondary">Yönetim Sistemi</small>
        </div>
      </div>

      <ul className="nav nav-pills flex-column mb-auto gap-1 mt-3">
        <MenuLink to="/dashboard" icon="bi-speedometer2">
          Gösterge Paneli
        </MenuLink>
        <MenuLink to="/" icon="bi-box-seam">
          Ürünler ve Stok
        </MenuLink>
        <MenuLink to="/my-assignments" icon="bi-shield-check">
          Zimmetlerim
        </MenuLink>
        <MenuLink to="/my-requests" icon="bi-send">
          Taleplerim
        </MenuLink>

        {(userRole === "Admin" || userRole === "Supervisor") && (
          <>
            <span className="side-label">Yönetim Paneli</span>
            <MenuLink to="/requests" icon="bi-inbox">
              Talep Yönetimi
            </MenuLink>
            <MenuLink to="/all-assignments" icon="bi-building">
              Kurum Zimmetleri
            </MenuLink>
            <MenuLink to="/logs" icon="bi-archive">
              TİF İşlem Geçmişi
            </MenuLink>
            {userRole === "Admin" && (
              <>
                <MenuLink to="/categories" icon="bi-tags">
                  Kategoriler
                </MenuLink>
                <MenuLink to="/personnel" icon="bi-people">
                  Personel
                </MenuLink>
              </>
            )}
          </>
        )}
        <span className="side-label">Hesap</span>
        <MenuLink to="/profile" icon="bi-person-gear">
          Hesabım
        </MenuLink>
      </ul>

      {/* ALT BLOK */}
      <div className="border-top pt-3">
        <div className="d-flex justify-content-between align-items-center mb-3 px-1">
          <span className="small text-secondary">Oturum</span>
          <span
            className="badge px-3 py-2"
            style={{ backgroundColor: "var(--marka-acik)", color: "var(--marka)" }}
          >
            {roleLabels[userRole] || userRole}
          </span>
        </div>
        <button
          onClick={onLogout}
          className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
        >
          <i className="bi bi-box-arrow-right"></i> Çıkış Yap
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
