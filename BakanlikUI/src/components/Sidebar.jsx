import React from "react";
import { Link, useLocation } from "react-router-dom";

function Sidebar({ userRole, onLogout }) {
  const location = useLocation();

  // aktif menünün arka plan rengini kurumsal yapıyoruz
  const activeStyle = { backgroundColor: "#0f4c5c", color: "white" };

  return (
    <div
      className="d-flex flex-column flex-shrink-0 p-3 bg-white vh-100 border-end shadow-sm"
      style={{ width: "280px" }}
    >
      <a
        href="/"
        className="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-dark text-decoration-none px-2"
      >
        <span className="fs-5 fw-bolder" style={{ color: "#0f4c5c" }}>
          🏢 Bakanlık Depo
        </span>
      </a>
      <hr className="text-secondary opacity-25" />

      <div className="mb-3 px-2">
        <span className="badge w-100 py-2 fs-6 text-dark bg-light border">
          Oturum: {userRole}
        </span>
      </div>

      <ul className="nav nav-pills flex-column mb-auto gap-2 px-2">
        {/* YENİ EKLENEN DASHBOARD LİNKİ (Sıranın en üstünde) */}
        <li className="nav-item">
          <Link
            to="/dashboard"
            className={`nav-link fw-bold ${location.pathname === "/dashboard" ? "active" : "text-secondary"}`}
            style={location.pathname === "/dashboard" ? activeStyle : {}}
          >
            📊 Gösterge Paneli
          </Link>
        </li>

        <li className="nav-item">
          <Link
            to="/"
            className={`nav-link fw-bold ${location.pathname === "/" ? "active" : "text-secondary"}`}
            style={location.pathname === "/" ? activeStyle : {}}
          >
            📦 Ürünler ve Stok
          </Link>
        </li>

        <li className="nav-item">
          <Link
            to="/my-assignments"
            className={`nav-link fw-bold ${location.pathname === "/my-assignments" ? "active" : "text-secondary"}`}
            style={location.pathname === "/my-assignments" ? activeStyle : {}}
          >
            🛡️ Zimmetlerim
          </Link>
        </li>

        {/* SADECE YETKİLİLERİN GÖRECEĞİ MENÜLER */}
        {(userRole === "Admin" || userRole === "Supervisor") && (
          <>
            <hr className="text-secondary opacity-25 my-2" />
            <small
              className="text-muted fw-bold px-2 mb-1"
              style={{ fontSize: "0.75rem", letterSpacing: "1px" }}
            >
              YÖNETİM PANELİ
            </small>

            <li>
              <Link
                to="/requests"
                className={`nav-link fw-bold ${location.pathname === "/requests" ? "active" : "text-secondary"}`}
                style={location.pathname === "/requests" ? activeStyle : {}}
              >
                📥 Talep Yönetimi
              </Link>
            </li>
            <li>
              <Link
                to="/all-assignments"
                className={`nav-link fw-bold ${location.pathname === "/all-assignments" ? "active" : "text-secondary"}`}
                style={
                  location.pathname === "/all-assignments" ? activeStyle : {}
                }
              >
                🏢 Kurum Zimmetleri
              </Link>
            </li>
            <li>
              <Link
                to="/logs"
                className={`nav-link fw-bold ${location.pathname === "/logs" ? "active" : "text-secondary"}`}
                style={location.pathname === "/logs" ? activeStyle : {}}
              >
                🗄️ TİF İşlem Geçmişi
              </Link>
            </li>
          </>
        )}
      </ul>

      <hr className="text-secondary opacity-25" />
      <div className="dropdown px-2">
        <button
          onClick={onLogout}
          className="btn btn-outline-danger w-100 fw-bold"
        >
          🚪 Çıkış Yap
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
