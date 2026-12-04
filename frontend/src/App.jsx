import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

import { ScrollTrigger } from "gsap/ScrollTrigger";

// Public components
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ProjectDetails from "./pages/ProjectDetails";
import Preloader from "./components/Preloader";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import CustomCursor from "./components/CustomCursor";

// Admin components
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

import "./styles/global.css";

// Scroll to top and refresh animations on route changes
function RouteEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);

    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}


function AppContent() {
  const location = useLocation();

  const isAdminPage = location.pathname.startsWith("/admin");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAdminPage) {
      setLoading(false);
    }
  }, [isAdminPage]);

  return (
    <>
      <RouteEffects />

      {/* Custom cursor on BOTH public and admin pages */}
      <CustomCursor />

      {/* Public website components */}
      {!isAdminPage && (
        <>
          {loading && <Preloader onComplete={() => setLoading(false)} />}

          <Navbar />
        </>
      )}

      <main className={isAdminPage ? "admin-app-main" : "site-main"}>
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Home />} />
          <Route path="/projects/:slug" element={<ProjectDetails />} />

          {/* ADMIN ROUTES */}
          <Route
            path="/admin"
            element={<Navigate to="/admin/login" replace />}
          />

          <Route path="/admin/login" element={<AdminLogin />} />

          <Route
            path="/admin/dashboard"
            element={
              <AdminProtectedRoute>
                <AdminDashboard />
              </AdminProtectedRoute>
            }
          />

          {/* PAGE NOT FOUND */}
          <Route
            path="*"
            element={<div className="detail-page">Page not found.</div>}
          />
        </Routes>
      </main>

      {/* Public footer and WhatsApp button */}
      {!isAdminPage && (
        <>
          <Footer />
          <WhatsAppButton />
        </>
      )}
    </>
  );
}


export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
