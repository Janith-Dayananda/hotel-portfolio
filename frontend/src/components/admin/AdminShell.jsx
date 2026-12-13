import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "@/lib/client-api";
import { Icon, Kbd, initials } from "./ui";
import { CommandPalette } from "./CommandPalette";

const NAV = [
  { group: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: "dashboard" }] },
  { group: "Website", items: [{ href: "/admin/portfolio", label: "Website content", icon: "content" }] },
  {
    group: "System",
    items: [
      { href: "/admin/activity", label: "Activity log", icon: "activity" },
      { href: "/admin/settings", label: "Settings", icon: "settings" },
    ],
  },
];
const ALL = NAV.flatMap((g) => g.items);

export function AdminShell({ email, name, brandName = "Hotel PMS", children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const isActive = (href) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const current = ALL.find((n) => isActive(n.href));

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST", body: {} });
    } catch {
      /* redirect anyway */
    }
    navigate("/admin/login", { replace: true });
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-[#071f1b] text-slate-300">
      <div className="flex h-16 shrink-0 items-center gap-3 px-5">
        <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-lg bg-white/10">🏨</span>
        <div className="leading-tight">
          <p className="max-w-[174px] truncate text-[15px] font-semibold text-white">{brandName}</p>
          <p className="text-[11px] uppercase tracking-widest text-amber-200/75">Admin CMS</p>
        </div>
      </div>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-2">
        {NAV.map((g) => (
          <div key={g.group} className="mb-5">
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">{g.group}</p>
            <ul className="space-y-0.5">
              {g.items.map((n) => {
                const active = isActive(n.href);
                return (
                  <li key={n.href}>
                    <Link
                      to={n.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${active ? "text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
                    >
                      {active && (
                        <motion.span
                          layoutId="admin-nav"
                          className="absolute inset-0 rounded-lg bg-[#123c32] shadow-lg shadow-black/20 ring-1 ring-[#c9a96e]/35"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      <Icon name={n.icon} className="relative" />
                      <span className="relative">{n.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c9a96e] text-sm font-semibold text-[#071f1b]">
            {initials(name || email)}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-medium text-white">{name || "Admin"}</p>
            <p className="truncate text-xs text-slate-400">{email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="logout" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="hotel-admin min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">{sidebar}</aside>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button type="button" aria-label="Close menu" className="absolute inset-0 bg-slate-900/60" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative h-full w-[264px] shadow-2xl"
            >
              {sidebar}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <CommandPalette open={palette} onClose={() => setPalette(false)} onLogout={logout} />

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Icon name="menu" size={22} />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline">Admin</span>
              <span className="hidden text-slate-300 sm:inline">/</span>
              <span className="font-semibold text-slate-900">{current?.label ?? "Admin"}</span>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPalette(true)}
              className="hidden h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 pl-3 pr-2 text-sm text-slate-500 transition hover:border-slate-300 hover:bg-white sm:flex"
            >
              <Icon name="search" size={15} /> Search or jump to… <Kbd>Ctrl K</Kbd>
            </button>
            <button type="button" onClick={() => setPalette(true)} aria-label="Search" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 sm:hidden">
              <Icon name="search" size={20} />
            </button>
            <a href="/" target="_blank" rel="noopener noreferrer" className="btn-admin-ghost !h-9">
              <span className="hidden sm:inline">View live site</span><span className="sm:hidden">Site</span> <Icon name="external" size={15} />
            </a>
          </div>
        </header>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
