import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function getInitialTheme() {
  if (typeof window === "undefined") return "dark";
  return window.localStorage.getItem("app-theme") || "dark";
}

function SideItem({ to, children, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        [
          "flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium transition-all duration-200",
          isActive
            ? "border-[rgba(197,154,68,0.32)] bg-[radial-gradient(circle_at_top_left,rgba(168,129,58,0.16),transparent_36%),linear-gradient(180deg,rgba(50,43,28,0.98),rgba(38,33,23,0.98))] text-[#fff3d2]"
            : "border-[var(--app-border)] bg-[var(--app-surface-soft)] text-[var(--app-text-soft)] hover:bg-[rgba(255,255,255,0.08)] hover:text-[var(--app-text)]",
        ].join(" ")
      }
    >
      <span className="text-lg">◫</span>
      <span>{children}</span>
    </NavLink>
  );
}

export default function SuperAdminLayout({ children }) {
  const { logoutSuperAdmin, superAdmin } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    window.localStorage.setItem("app-theme", theme);
  }, [theme]);

  function sair() {
    logoutSuperAdmin();
    navigate("/super-admin/login");
  }

  function toggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  return (
    <div className="app-shell min-h-screen">
      <div className="flex min-h-screen">
        <aside className="app-sidebar hidden w-72 border-r backdrop-blur-xl md:flex md:flex-col">
          <div className="border-b border-[var(--app-border)] px-5 py-5">
            <div className="app-text-primary text-lg font-bold">Super Admin</div>
            <div className="app-text-muted text-xs">Gestão de empresas e licenças</div>
          </div>

          <div className="px-3 py-4">
            <SideItem to="/super-admin/empresas">Empresas</SideItem>
          </div>

          <div className="mt-auto border-t border-white/5 p-3">
            <div className="app-panel-soft mb-3 rounded-2xl px-4 py-3">
              <div className="app-text-muted text-xs uppercase tracking-[0.22em]">Usuário</div>
              <div className="app-text-primary mt-2 text-sm font-semibold">{superAdmin?.tipo || "super_admin"}</div>
            </div>
            <button
              onClick={sair}
              className="w-full rounded-2xl border border-[rgba(164,80,69,0.22)] bg-[rgba(164,80,69,0.12)] px-4 py-3 text-sm font-semibold text-[#f4d5cf] transition hover:bg-[rgba(164,80,69,0.18)]"
            >
              Sair
            </button>
          </div>
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
            <div className="app-sidebar absolute left-0 top-0 h-full w-[88%] max-w-[340px] border-r p-3">
              <div className="mb-4 flex items-center justify-between border-b border-[var(--app-border)] px-2 pb-4 pt-2">
                <div>
                  <div className="app-text-primary text-lg font-bold">Super Admin</div>
                  <div className="app-text-muted text-xs">Painel rural</div>
                </div>
                <button onClick={() => setMobileOpen(false)} className="app-theme-toggle rounded-xl px-3 py-2">✕</button>
              </div>
              <SideItem to="/super-admin/empresas" onClick={() => setMobileOpen(false)}>Empresas</SideItem>
              <button
                onClick={sair}
                className="mt-4 w-full rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200"
              >
                Sair
              </button>
            </div>
          </div>
        ) : null}

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="app-header sticky top-0 z-30 border-b px-4 py-4 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button onClick={() => setMobileOpen(true)} className="app-theme-toggle rounded-xl px-3 py-2 md:hidden">☰</button>
                <div>
                  <div className="app-text-primary text-lg font-bold">Empresas</div>
                  <div className="app-text-muted text-xs">Controle de licenças e identidade visual</div>
                </div>
              </div>
              <div className="hidden items-center gap-3 md:flex">
                <button onClick={sair} className="rounded-xl border border-[rgba(164,80,69,0.22)] bg-[rgba(164,80,69,0.12)] px-4 py-2.5 text-sm font-semibold text-[#f4d5cf] md:inline-flex">
                  Sair
                </button>
              </div>
            </div>
          </header>

          <main className="p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
