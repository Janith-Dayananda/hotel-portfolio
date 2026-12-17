import { useEffect, useMemo, useState } from "react";
import { api, errMsg } from "@/lib/client-api";
import { DEFAULT_THEME_ID, THEMES, getTheme, themeTokenStyle } from "@/lib/appearanceThemes";
import { Icon, PageHeader, Spinner } from "@/components/admin/ui";

const PREVIEW_QUERY = (id) => `/?themePreview=${encodeURIComponent(id)}`;
const dateLabel = (value) => value ? new Date(value).toLocaleString() : "Not published yet";

function MiniPreview({ item }) {
  const vars = themeTokenStyle(item.id);
  return <div aria-hidden="true" className="appearance-mini" style={vars}>
    <div className="appearance-mini-nav"><span>Serendib Sanctuary</span><i /></div>
    <div className="appearance-mini-hero"><small>CONNECTED HOTEL OPERATIONS</small><b>Hospitality, thoughtfully connected.</b><span>Explore the platform</span></div>
    <div className="appearance-mini-cards"><i /><i /><i /></div>
    <div className="appearance-mini-footer" />
  </div>;
}

export default function AppearancePage() {
  const [active, setActive] = useState(null);
  const [selected, setSelected] = useState(null);
  const [viewport, setViewport] = useState("desktop");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const dirty = active !== null && selected !== active.activeTheme;
  const current = useMemo(() => THEMES.find((item) => item.id === (active?.activeTheme ?? selected)) ?? getTheme(active?.activeTheme ?? selected), [active, selected]);

  useEffect(() => {
    let alive = true;
    api("/api/admin/portfolio/appearance").then((data) => {
      if (!alive) return;
      setActive(data);
      setSelected(data.activeTheme);
    }).catch((e) => { if (alive) setError(errMsg(e)); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  async function publish(themeId) {
    if (saving) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const saved = await api("/api/admin/portfolio/appearance", { method: "PATCH", body: { themeId } });
      setActive(saved); setSelected(saved.activeTheme); setNotice("Theme published. The public website will use this appearance now.");
    } catch (e) { setError(errMsg(e)); }
    finally { setSaving(false); }
  }

  function restoreDefault() {
    if (selected === DEFAULT_THEME_ID && !dirty) return;
    if (window.confirm("Publish Midnight Navy & Champagne Gold as the website default? This only changes the appearance.")) publish(DEFAULT_THEME_ID);
  }

  if (loading) return <div className="py-24 text-center text-slate-500" role="status"><Spinner className="mr-2 text-blue-600" />Loading appearance settings…</div>;
  if (!active) return <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">Could not load appearance settings. {error}<button className="ml-3 underline" onClick={() => window.location.reload()}>Retry</button></div>;

  return <div className="appearance-page">
    <PageHeader title="Website Appearance & Theme" subtitle="Customize the visual identity of your Hotel Portfolio website with professionally designed hospitality colour themes." />
    <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="active-theme-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Currently published</p><h2 id="active-theme-title" className="mt-1 text-lg font-semibold text-slate-900">{getTheme(active.activeTheme).name}</h2><p className="mt-1 text-sm text-slate-500">Last updated {dateLabel(active.updatedAt)}{active.updatedBy ? ` · by ${active.updatedBy}` : ""}</p></div>
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800"><span className="h-2 w-2 rounded-full bg-emerald-600" />Active on public website</span>
      </div>
      <div className="mt-4 flex gap-2" aria-label="Published theme palette">{getTheme(active.activeTheme).id === "legacy-emerald" ? ["#071f1b", "#123c32", "#c9a96e", "#ffffff"] .map((c) => <span key={c} className="h-7 w-12 rounded-md border border-slate-200" style={{ backgroundColor: c }} title={c} />) : THEMES.find((t) => t.id === active.activeTheme)?.["id"] && Object.keys(themeTokenStyle(active.activeTheme)).slice(0, 4).map((k) => <span key={k} className="h-7 w-12 rounded-md border border-slate-200" style={{ backgroundColor: themeTokenStyle(active.activeTheme)[k] }} />)}</div>
    </section>

    <section aria-labelledby="available-themes-title">
      <div className="mb-4"><h2 id="available-themes-title" className="text-lg font-semibold text-slate-900">Available themes</h2><p className="mt-1 text-sm text-slate-500">Selecting a theme changes only this preview until you publish it.</p></div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {THEMES.map((item) => {
          const chosen = selected === item.id;
          const published = active.activeTheme === item.id;
          return <button key={item.id} type="button" aria-pressed={chosen} onClick={() => { setSelected(item.id); setNotice(""); setError(""); }} className={`appearance-theme-card text-left ${chosen ? "is-selected" : ""}`}>
            <div className="relative"><MiniPreview item={item} />{published && <span className="absolute right-2 top-2 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-emerald-800 shadow">Published</span>}{chosen && <span className="absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-slate-900 text-white"><Icon name="check" size={15} /></span>}</div>
            <div className="p-4"><div className="flex items-start justify-between gap-2"><h3 className="text-sm font-semibold leading-5 text-slate-900">{item.name}</h3><span className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2" style={{ borderColor: chosen ? "#2563eb" : "#cbd5e1", background: chosen ? "#2563eb" : "white", boxShadow: chosen ? "inset 0 0 0 3px white" : "none" }} /></div><p className="mt-1.5 min-h-[2.5rem] text-xs leading-5 text-slate-500">{item.description}</p><div className="mt-3 flex gap-1.5" aria-label={`${item.name} colour palette`}>{[item.primary, item.primarySecondary, item.accent, item.pageBg, item.surface].map((color) => <span key={color} className="h-5 flex-1 rounded border border-black/5" style={{ backgroundColor: color }} title={color} />)}</div></div>
          </button>;
        })}
      </div>
    </section>

    <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-labelledby="live-preview-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-5"><div><h2 id="live-preview-title" className="font-semibold text-slate-900">Live website preview</h2><p className="mt-1 text-xs text-slate-500">Previewing {current.name}; changes are not public until published.</p></div><div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1" aria-label="Preview size">{[["desktop", "Desktop"], ["tablet", "Tablet"], ["mobile", "Mobile"]].map(([size, label]) => <button key={size} type="button" onClick={() => setViewport(size)} aria-pressed={viewport === size} className={`rounded-md px-2.5 py-1.5 text-xs font-medium ${viewport === size ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>{label}</button>)}</div></div>
      <div className="flex justify-center overflow-auto bg-slate-100 p-3 sm:p-6"><iframe key={selected} title={`Website preview using ${current.name}`} src={PREVIEW_QUERY(selected)} className={`appearance-preview-frame preview-${viewport}`} /></div>
    </section>

    {(error || notice) && <p className={`mt-4 rounded-lg px-4 py-3 text-sm ${error ? "border border-red-200 bg-red-50 text-red-700" : "border border-emerald-200 bg-emerald-50 text-emerald-800"}`} role={error ? "alert" : "status"}>{error || notice}</p>}
    <div className="sticky bottom-3 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:px-4"><button type="button" className="btn-admin-ghost" disabled={!dirty || saving} onClick={() => { setSelected(active.activeTheme); setError(""); setNotice("Unsaved selection discarded."); }}>Cancel changes</button><div className="flex flex-wrap gap-2"><button type="button" className="btn-admin-ghost" disabled={saving} onClick={restoreDefault}>Restore default</button><button type="button" className="btn-admin" disabled={!dirty || saving} onClick={() => publish(selected)}>{saving && <Spinner />}{saving ? "Publishing…" : "Save & Publish"}</button></div></div>
  </div>;
}
