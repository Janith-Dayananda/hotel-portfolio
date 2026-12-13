import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { PortfolioProvider, usePortfolio } from "@/components/mobixa/adminTools";
import { ContentEditor, SECTIONS } from "@/components/admin/ContentEditor";
import { ItemsPanel } from "@/components/admin/ItemsPanel";
import { GROUPS, META } from "@/components/admin/adminMeta";
import { Icon, PageHeader, Skeleton } from "@/components/admin/ui";

// Slide-over with the real home page in an iframe. It reloads by itself after every save.
function PreviewDrawer({ open, onClose }) {
  const { version } = usePortfolio();
  const [device, setDevice] = useState("mobile");
  const [bump, setBump] = useState(0);
  const scale = 0.4;
  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          aria-label="Live preview"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 340, damping: 34 }}
          className="fixed inset-y-0 right-0 z-40 flex w-[min(100vw,520px)] flex-col border-l border-slate-200 bg-white shadow-2xl"
        >
          <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4">
            <p className="text-sm font-semibold text-slate-900">Live preview</p>
            <div className="flex items-center gap-2">
              <div className="flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label="Preview size">
                {[["mobile", "Mobile"], ["desktop", "Desktop"]].map(([d, l]) => (
                  <button key={d} type="button" onClick={() => setDevice(d)} className={`rounded-md px-3 py-1 text-xs font-semibold transition ${device === d ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>{l}</button>
                ))}
              </div>
              <button type="button" onClick={() => setBump((b) => b + 1)} aria-label="Reload preview" title="Reload" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Icon name="refresh" size={17} /></button>
              <button type="button" onClick={onClose} aria-label="Close preview" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Icon name="close" size={18} /></button>
            </div>
          </div>
          <div className="flex-1 overflow-auto bg-slate-200 p-4">
            <div className="mx-auto overflow-hidden rounded-xl bg-white shadow-lg" style={{ width: device === "mobile" ? 390 : 1280 * scale, minHeight: 560 }}>
              <iframe
                key={`${version}-${device}-${bump}`}
                src="/"
                title="Live preview of the website"
                className="block border-0 bg-white"
                style={device === "mobile" ? { width: 390, height: 720 } : { width: 1280, height: 560 / scale, transform: `scale(${scale})`, transformOrigin: "top left" }}
              />
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function Screen() {
  const { items, content, loaded } = usePortfolio();
  const [params, setParams] = useSearchParams();
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const asked = params.get("tab");
  const tab = META[asked] ? asked : "plans";

  // Closing the tab or reloading with unsaved edits asks first.
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const go = (k) => {
    if (k === tab) return;
    if (dirty && !window.confirm("You have unsaved changes. Leave without saving?")) return;
    setDirty(false);
    setParams({ tab: k }, { replace: true });
  };

  // Wait for the saved content so an editor never starts from the defaults and overwrites it.
  if (!loaded)
    return (
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]" role="status" aria-label="Loading">
        <div className="space-y-2">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-10" />)}</div>
        <Skeleton className="h-96 !rounded-xl" />
      </div>
    );
  const [title, desc, icon] = META[tab];
  const count = (k) => items.filter((i) => i.kind === k).length;
  const badgeFor = (k) => (SECTIONS[k] ? (content[k] ? "✓" : "") : count(k) || "");

  return (
    <>
      <div className="mb-5 flex justify-end">
        <button type="button" onClick={() => setPreview(true)} className="btn-admin-ghost">
          <Icon name="eye" size={16} /> Live preview
        </button>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Content sections" className="lg:sticky lg:top-24 lg:self-start">
          {GROUPS.map(([group, keys]) => (
            <div key={group} className="mb-5">
              <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{group}</p>
              <ul className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:flex-col lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden">
                {keys.map((k) => {
                  const on = k === tab;
                  const badge = badgeFor(k);
                  return (
                    <li key={k} className="shrink-0">
                      <button
                        type="button"
                        aria-current={on ? "page" : undefined}
                        onClick={() => go(k)}
                        className={`flex h-10 w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition ${on ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}
                      >
                        <Icon name={META[k][2]} size={16} />
                        <span className="flex-1 text-left">{META[k][0]}</span>
                        {badge !== "" && <span className={`rounded-full px-1.5 text-xs font-semibold ${on ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"}`}>{badge}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <section className="min-w-0">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Icon name={icon} size={20} />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
              <p className="mt-0.5 text-sm text-slate-500">{desc}</p>
            </div>
          </div>
          {SECTIONS[tab] ? <ContentEditor key={tab} section={tab} onDirty={setDirty} /> : <ItemsPanel key={tab} kind={tab} />}
        </section>
      </div>
      <PreviewDrawer open={preview} onClose={() => setPreview(false)} />
    </>
  );
}

export default function PortfolioAdminPage() {
  return (
    <PortfolioProvider>
      <PageHeader title="Website content" subtitle="Everything visitors see on the home page is edited here. Changes go live as soon as you save." />
      <Screen />
    </PortfolioProvider>
  );
}
