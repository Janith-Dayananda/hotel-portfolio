import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Icon, Kbd } from "./ui";
import { META } from "./adminMeta";

const PAGES = [
  ["Dashboard", "/admin", "dashboard"],
  ["Website content", "/admin/portfolio", "content"],
  ["Activity log", "/admin/activity", "activity"],
  ["Settings", "/admin/settings", "settings"],
];

// Ctrl/Cmd + K: type to jump to any page or content section.
export function CommandPalette({ open, onClose, onLogout }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef(null);

  const commands = useMemo(
    () => [
      ...PAGES.map(([label, href, icon]) => ({ label, group: "Go to", icon, run: () => navigate(href) })),
      ...Object.entries(META).map(([k, [label, desc, icon]]) => ({ label, group: "Edit", icon, keywords: desc, run: () => navigate(`/admin/portfolio?tab=${k}`) })),
      { label: "View live site", group: "Actions", icon: "external", run: () => window.open("/", "_blank", "noopener") },
      { label: "Sign out", group: "Actions", icon: "logout", run: onLogout },
    ],
    [navigate, onLogout],
  );
  const list = commands.filter((c) => `${c.label} ${c.keywords ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));

  useEffect(() => {
    if (!open) return;
    setQ("");
    setActive(0);
    const t = setTimeout(() => input.current?.focus(), 30);
    return () => clearTimeout(t);
  }, [open]);
  useEffect(() => setActive(0), [q]);

  const run = (c) => {
    onClose();
    c?.run();
  };
  const onKey = (e) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, list.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(list[active]);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Close search" className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-label="Search"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4">
              <Icon name="search" className="text-slate-400" />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Search pages and content sections…" className="h-14 flex-1 bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400" />
              <Kbd>Esc</Kbd>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
              {list.length === 0 && <li className="px-3 py-8 text-center text-sm text-slate-500">Nothing matches “{q}”.</li>}
              {list.map((c, i) => (
                <li key={`${c.group}-${c.label}`} role="option" aria-selected={i === active}>
                  <button
                    type="button"
                    onMouseMove={() => setActive(i)}
                    onClick={() => run(c)}
                    className={`flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition ${i === active ? "bg-blue-600 text-white" : "text-slate-700"}`}
                  >
                    <Icon name={c.icon} size={16} className={i === active ? "text-white" : "text-slate-400"} />
                    <span className="flex-1 font-medium">{c.label}</span>
                    <span className={`text-xs ${i === active ? "text-blue-100" : "text-slate-400"}`}>{c.group}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-4 border-t border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-500">
              <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> to move</span>
              <span className="flex items-center gap-1"><Kbd>Enter</Kbd> to open</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
