import { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

// Bileşenleri İçeri Aktarıyoruz
import LoginPage from "./LoginPage";
import Sidebar from "./components/Sidebar";
import ProductsPage from "./pages/ProductsPage";
import RequestsPage from "./pages/RequestsPage";
import LogsPage from "./pages/LogsPage";
import AllAssignmentsPage from "./pages/AllAssignmentsPage";
import AssignmentsPage from "./pages/AssignmentsPage";
import DashboardPage from "./pages/DashboardPage";
import CategoriesPage from "./pages/CategoriesPage";
import PersonnelPage from "./pages/PersonnelPage";
import ProfilePage from "./pages/ProfilePage";
import MyRequestsPage from "./pages/MyRequestsPage";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("userRole") || "User");
  const [menuAcik, setMenuAcik] = useState(false); // mobil menu durumu

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setRole(localStorage.getItem("userRole") || "User");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("expiration");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userName");
    setIsLoggedIn(false);
    setRole("User");
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLoginSuccess} />;
  }

  // --- PROFESYONEL ADMIN LAYOUT (METRONIC BENZERİ) ---
  return (
    <Router>
      <div className="d-flex vh-100 bg-light overflow-hidden">
        {/* SOL MENÜ (mobilde hamburger ile açılır) */}
        <div className={`sidebar-wrap ${menuAcik ? "acik" : ""}`}>
          <Sidebar
            userRole={role}
            onLogout={handleLogout}
            onNavigate={() => setMenuAcik(false)}
          />
        </div>
        {menuAcik && (
          <div
            className="menu-karartma d-lg-none"
            onClick={() => setMenuAcik(false)}
          ></div>
        )}

        {/* SAĞ İÇERİK ALANI (Değişen Kısım) */}
        <div className="d-flex flex-column flex-grow-1 overflow-auto">
          <header className="bg-white shadow-sm p-3 mb-4 d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-outline-secondary menu-btn"
                onClick={() => setMenuAcik(true)}
                aria-label="Menüyü aç"
              >
                <i className="bi bi-list fs-5"></i>
              </button>
              <h5 className="m-0 fw-bold" style={{ color: "var(--marka)" }}>
                Depo & Zimmet Yönetim Sistemi
              </h5>
            </div>
            <span className="badge text-bg-light border">
              <i className="bi bi-person-circle me-1"></i>
              {localStorage.getItem("userName")
                ? `${localStorage.getItem("userName")} · `
                : ""}
              {role === "Admin"
                ? "Yönetici"
                : role === "Supervisor"
                  ? "Amir"
                  : "Personel"}
            </span>
          </header>

          {/* DİNAMİK SAYFALARIN GELDİĞİ YER */}
          <main className="container-fluid px-4 pb-4">
            <Routes>
              {/* HERKESİN GÖRECEĞİ ROTALAR */}
              <Route path="/" element={<ProductsPage userRole={role} />} />

              {/* 2. EKSİK BURASIYDI: Zimmetlerim rotasını eklememiştin! */}
              <Route
                path="/my-assignments"
                element={<AssignmentsPage userRole={role} />}
              />

              {/* Herkes kendi taleplerinin akibetini gorebilir */}
              <Route path="/my-requests" element={<MyRequestsPage />} />

              {/* SADECE YETKİLİLERİN GÖRECEĞİ ROTALAR */}
              <Route
                path="/requests"
                element={
                  role === "Admin" || role === "Supervisor" ? (
                    <RequestsPage userRole={role} />
                  ) : (
                    <Navigate to="/" />
                  )
                }
              />

              <Route
                path="/logs"
                element={
                  role === "Admin" || role === "Supervisor" ? (
                    <LogsPage userRole={role} />
                  ) : (
                    <Navigate to="/" />
                  )
                }
              />
              <Route
                path="/all-assignments"
                element={
                  role === "Admin" || role === "Supervisor" ? (
                    <AllAssignmentsPage userRole={role} />
                  ) : (
                    <Navigate to="/" />
                  )
                }
              />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route
                path="/categories"
                element={
                  role === "Admin" ? <CategoriesPage /> : <Navigate to="/" />
                }
              />
              <Route
                path="/personnel"
                element={
                  role === "Admin" ? <PersonnelPage /> : <Navigate to="/" />
                }
              />
              <Route path="/profile" element={<ProfilePage />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
