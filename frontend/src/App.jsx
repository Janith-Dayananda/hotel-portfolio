import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { Providers } from "@/components/Providers";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ToastProvider } from "@/components/admin/Toast";
import HomePage from "@/pages/HomePage";
import PortfolioAdminPage from "@/pages/admin/PortfolioAdminPage";
import Portfolio from "@/components/mobixa/Portfolio";
import LoginPage from "@/pages/admin/LoginPage";
import AdminLayout from "@/pages/admin/AdminLayout";
import DashboardPage from "@/pages/admin/DashboardPage";
import SettingsPage from "@/pages/admin/SettingsPage";
import ActivityPage from "@/pages/admin/ActivityPage";

// Wraps every /admin page: its own look and toast messages.
function AdminRoot({ children }) {
  return (
    <div className="hotel-admin admin-root min-h-screen bg-slate-100 text-slate-900" style={{ colorScheme: "light" }}>
      <ToastProvider>{children}</ToastProvider>
    </div>
  );
}

const PORTFOLIO_SECTIONS = new Set([
  "overview",
  "platform",
  "features",
  "videos",
  "pricing",
  "customers",
  "feedback",
  "gallery",
  "stack",
  "about",
  "contact",
]);

function PortfolioSectionRoute() {
  const { section } = useParams();
  const location = useLocation();
  const initialRole = new URLSearchParams(location.search).get("role");

  useEffect(() => {
    if (PORTFOLIO_SECTIONS.has(section)) {
      document.getElementById(section)?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }
  }, [section]);

  if (!PORTFOLIO_SECTIONS.has(section)) return <Navigate to="/" replace />;
  return <Portfolio key={`${section}-${initialRole ?? ""}`} section={section} initialRole={initialRole} />;
}

export default function App() {
  // The new portfolio is light-only, so the dark/light toggle is hidden there.
  const location = useLocation();
  const navigate = useNavigate();
  const isPortfolio = location.pathname === "/" || PORTFOLIO_SECTIONS.has(location.pathname.slice(1));

  useEffect(() => {
    const initialHash = location.hash.slice(1);
    if (PORTFOLIO_SECTIONS.has(initialHash)) {
      navigate(`/${initialHash}`, { replace: true });
    } else if (initialHash === "top") {
      navigate("/", { replace: true });
    }

    function scrollWithoutHash(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      const link = event.target.closest('a[href^="#"]');
      const targetId = link?.getAttribute("href")?.slice(1);
      if (!targetId) return;

      if (!PORTFOLIO_SECTIONS.has(targetId) && targetId !== "top") return;
      event.preventDefault();
      navigate(targetId === "top" ? "/" : `/${targetId}`);
    }

    document.addEventListener("click", scrollWithoutHash);
    return () => document.removeEventListener("click", scrollWithoutHash);
  }, [location.hash, navigate]);

  return (
    <Providers>
      <Routes>
        <Route path="/" element={<Portfolio />} />
        <Route path="/:section" element={<PortfolioSectionRoute />} />
        <Route path="/case-study" element={<HomePage />} />
        <Route
          path="/admin/login"
          element={
            <AdminRoot>
              <LoginPage />
            </AdminRoot>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoot>
              <AdminLayout />
            </AdminRoot>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="portfolio" element={<PortfolioAdminPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="activity" element={<ActivityPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isPortfolio && !location.pathname.startsWith("/admin") && <ThemeToggle />}
    </Providers>
  );
}
