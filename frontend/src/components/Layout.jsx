import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { buildFileUrl } from "../services/api";

function initials(value) {
  const text = String(value || "CRM").trim();
  return text.slice(0, 2).toUpperCase();
}

function getPageTitle(pathname) {
  const map = {
    "/": "Dashboard",
    "/clientes": "Clientes",
    "/imoveis": "Imóveis",
    "/mapa-fazendas": "Mapa das fazendas",
    "/visitas": "Agenda e visitas",
    "/negociacoes": "Negociações",
    "/corretores": "Corretores",
    "/propostas": "Propostas",
  };

  if (pathname.startsWith("/imoveis/")) return "Detalhe do imóvel";
  return map[pathname] || "Painel";
}

function getInitialTheme() {
  if (typeof window === "undefined") return "light";
  return window.localStorage.getItem("app-theme") || "dark";
}

function getMenuIcon(label) {
  const map = {
    Dashboard: "◫",
    Clientes: "◉",
    "Imóveis": "▣",
    "Mapa Fazendas": "◎",
    "Agenda / Visitas": "◷",
    Negociações: "◈",
    Corretores: "◪",
  };

  return map[label] || "•";
}

function MenuLink({ to, label, icon, collapsed, onClick, tone = "tone1" }) {
  const activeClass = "border-[rgba(197,154,68,0.32)] bg-[radial-gradient(circle_at_top_left,rgba(168,129,58,0.16),transparent_36%),linear-gradient(180deg,rgba(50,43,28,0.98),rgba(38,33,23,0.98))] text-[#fff3d2] shadow-[0_16px_28px_rgba(0,0,0,0.22)]";

  return (
    <NavLink
      to={to}
      title={collapsed ? label : ""}
      onClick={onClick}
      className={({ isActive }) =>
        [
          "group flex items-center gap-3 rounded-[1.25rem] border px-4 py-3 text-sm font-semibold transition-all duration-200",
          collapsed ? "justify-center px-3" : "",
          isActive
            ? activeClass
            : "border-transparent bg-transparent text-[#aeb8c4] hover:-translate-y-0.5 hover:border-[var(--app-border)] hover:bg-[var(--app-surface-soft)] hover:text-[#f0f3ec]",
        ].join(" ")
      }
    >
      <span className={`flex h-10 w-10 items-center justify-center rounded-2xl border text-base leading-none transition ${
        collapsed ? "" : "shrink-0"
      } ${
        icon
          ? "border-[var(--app-border)] bg-[rgba(255,255,255,0.04)] text-[#f4f1e7]"
          : ""
      }`}>
        {icon}
      </span>
      {!collapsed ? (
        <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span className="truncate">{label}</span>
          <span className="text-xs opacity-0 transition group-hover:opacity-60">›</span>
        </span>
      ) : null}
    </NavLink>
  );
}

function SidebarSection({ title, collapsed }) {
  if (collapsed) return null;
  return (
    <div className="px-3 pt-5 pb-2">
      <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#77808d]">{title}</div>
    </div>
  );
}

function SidebarContent({ collapsed, setCollapsed, handleLogout, user, isAdmin, isAtendente, theme, mobile = false, closeMobile }) {
  const empresaNome = user?.empresa_nome || "ImobiCRM";

  return (
    <div className="flex h-full flex-col">
      <div className={`flex items-center border-b border-[var(--app-border)] px-4 py-5 ${collapsed ? "justify-center" : "justify-between"}`}>
        <div className="flex items-center gap-3 min-w-0">
          {user?.empresa_logo ? (
            <img
              src={buildFileUrl(user.empresa_logo)}
              alt="Logo"
              className="h-12 w-12 rounded-[1.35rem] object-cover ring-1 ring-white/10"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-[1.35rem] border border-[rgba(201,152,50,0.24)] bg-[linear-gradient(145deg,rgba(201,152,50,0.20),rgba(47,107,61,0.16))] text-sm font-black tracking-[0.08em] text-[#f6e7b4] shadow-[0_10px_24px_rgba(15,24,16,0.18)]">
              {initials(empresaNome)}
            </div>
          )}

          {!collapsed ? (
            <div className="min-w-0">
              <div className="truncate text-lg font-bold tracking-tight text-[#f4f0e2]">{empresaNome}</div>
              <div className="truncate text-xs uppercase tracking-[0.18em] text-[#8f9987]">painel rural</div>
            </div>
          ) : null}
        </div>

        {!collapsed && !mobile ? (
          <button
            onClick={() => setCollapsed(true)}
            className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-soft)] px-3 py-2 text-[#f1f4ed] transition hover:bg-[rgba(255,255,255,0.08)]"
          >
            ☰
          </button>
        ) : null}

        {mobile ? (
          <button
            onClick={closeMobile}
            className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-soft)] px-3 py-2 text-[#f1f4ed] transition hover:bg-[rgba(255,255,255,0.08)]"
          >
            ✕
          </button>
        ) : null}
      </div>

      {collapsed && !mobile ? (
        <div className="px-3 pt-4">
          <button
            onClick={() => setCollapsed(false)}
            className="flex w-full items-center justify-center rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-soft)] px-3 py-3 text-[#f1f4ed] transition hover:bg-[rgba(255,255,255,0.08)]"
          >
            ☰
          </button>
        </div>
      ) : null}

      <SidebarSection title="principal" collapsed={collapsed} />
      <div className="px-3">
        <nav className="space-y-1.5">
          {!isAtendente ? <MenuLink to="/" icon={getMenuIcon("Dashboard")} label="Dashboard" collapsed={collapsed} onClick={closeMobile} tone="tone1" /> : null}
          <MenuLink to="/clientes" icon={getMenuIcon("Clientes")} label="Clientes" collapsed={collapsed} onClick={closeMobile} tone="tone2" />
          <MenuLink to="/imoveis" icon={getMenuIcon("Imóveis")} label="Imóveis" collapsed={collapsed} onClick={closeMobile} tone="accent" />
          <MenuLink to="/mapa-fazendas" icon={getMenuIcon("Mapa Fazendas")} label="Mapa Fazendas" collapsed={collapsed} onClick={closeMobile} tone="tone2" />
          <MenuLink to="/visitas" icon={getMenuIcon("Agenda / Visitas")} label="Agenda / Visitas" collapsed={collapsed} onClick={closeMobile} tone="tone3" />
          {!isAtendente ? <MenuLink to="/negociacoes" icon={getMenuIcon("Negociações")} label="Negociações" collapsed={collapsed} onClick={closeMobile} tone="tone1" /> : null}
        </nav>
      </div>

      {isAdmin ? <SidebarSection title="gestão" collapsed={collapsed} /> : null}
      {isAdmin ? (
        <div className="px-3">
          <nav className="space-y-1.5">
            <MenuLink to="/corretores" icon={getMenuIcon("Corretores")} label="Corretores" collapsed={collapsed} onClick={closeMobile} tone="tone2" />
          </nav>
        </div>
      ) : null}

      <div className="mt-auto border-t border-[var(--app-border)] p-3">
        {!collapsed ? (
          <div className="mb-3 rounded-[1.4rem] border border-[var(--app-border)] bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))] px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div className="text-[11px] uppercase tracking-[0.22em] text-[#8f9987]">Usuário</div>
            <div className="mt-2 truncate font-semibold text-[#f8f1dc]">{user?.nome || user?.email || "Usuário"}</div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="inline-flex rounded-full border border-[var(--app-border)] bg-[var(--app-surface-soft)] px-3 py-1 text-xs font-semibold text-[#d7ddd2]">
                {user?.perfil || "perfil"}
              </span>
              <span className="text-xs text-[#8f9987]">online</span>
            </div>
          </div>
        ) : null}

        <button
          onClick={handleLogout}
          title={collapsed ? "Sair" : ""}
          className={`flex w-full items-center gap-3 rounded-[1.25rem] border border-red-400/20 px-4 py-3 text-sm font-semibold transition ${
            theme === "dark" ? "" : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
          } ${
            collapsed ? "justify-center px-3" : ""
          } ${theme === "dark" ? "bg-[rgba(164,80,69,0.14)] text-[#f4d5cf] hover:bg-[rgba(164,80,69,0.2)]" : ""}`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-current/15 bg-current/8 text-base">⇆</span>
          {!collapsed ? <span>Sair</span> : null}
        </button>
      </div>
    </div>
  );
}

export default function Layout({ children }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);

  const perfil = String(user?.perfil || "").toLowerCase();
  const isAdmin = perfil === "admin";
  const isAtendente = perfil === "atendente";
  const pageTitle = useMemo(() => getPageTitle(location.pathname), [location.pathname]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    window.localStorage.setItem("app-theme", theme);
  }, [theme]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function closeMobile() {
    setMobileOpen(false);
  }

  function toggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  return (
    <div className="app-shell app-grid-backdrop min-h-screen">
      <div className="flex min-h-screen">
        <aside
          className={`app-sidebar sticky top-0 hidden h-screen border-r backdrop-blur-xl transition-all duration-300 md:flex md:flex-col ${
            collapsed ? "w-20" : "w-72"
          }`}
        >
          <SidebarContent
            collapsed={collapsed}
            setCollapsed={setCollapsed}
            handleLogout={handleLogout}
            user={user}
            isAdmin={isAdmin}
            isAtendente={isAtendente}
            theme={theme}
          />
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" onClick={closeMobile} />
            <div className="app-sidebar absolute left-0 top-0 h-full w-[88%] max-w-[340px] border-r shadow-2xl">
              <SidebarContent
                collapsed={false}
                setCollapsed={setCollapsed}
                handleLogout={handleLogout}
                user={user}
                isAdmin={isAdmin}
                isAtendente={isAtendente}
                theme={theme}
                mobile
                closeMobile={closeMobile}
              />
            </div>
          </div>
        ) : null}

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="app-header sticky top-0 z-30 border-b px-4 py-4 backdrop-blur-xl">
            <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  onClick={() => setMobileOpen(true)}
                  className="app-theme-toggle rounded-2xl px-3 py-2 md:hidden"
                >
                  ☰
                </button>

                <div className="min-w-0">
                  <div className="truncate text-lg font-bold tracking-tight text-[#f4f0e2]">{pageTitle}</div>
                  <div className="app-text-muted truncate text-xs">
                    {user?.empresa_nome || "ImobiCRM"} • {user?.nome || user?.email || "Usuário"}
                  </div>
                </div>
              </div>

              <div className="hidden items-center gap-3 md:flex" />
            </div>
          </header>

          <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
            <div className="mx-auto w-full max-w-[1600px]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
