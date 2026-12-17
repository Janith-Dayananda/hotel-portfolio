import { useEffect, useState } from "react";
import { api, errMsg } from "@/lib/client-api";
import { ABOUT, BRAND, CMS_PLANS, COMPARE, FAQ, HERO, ROLES, STACK, STATS, WHY_US } from "@/components/mobixa/portfolioData";
import { usePortfolio } from "@/components/mobixa/adminTools";
import { Badge, Card, Icon, Kbd, Spinner } from "./ui";
import { useToast } from "./Toast";

// A tiny schema language: obj / list (of objects) / rows (of [a, b, c] tuples) plus a few leaf types.
const text = (k, label, hint) => ({ t: "text", k, label, hint });
const companyLogo = (k, label, hint) => ({ t: "companyLogo", k, label, hint });
const heading = (label, hint) => ({ t: "heading", label, hint });
const area = (k, label, hint) => ({ t: "area", k, label, hint });
const lines = (k, label, hint) => ({ t: "lines", k, label, hint });
const num = (k, label, hint) => ({ t: "num", k, label, hint });
const bool = (k, label) => ({ t: "bool", k, label });
const pairs = (k, label, hint) => ({ t: "pairs", k, label, hint });
const obj = (fields) => ({ t: "obj", fields });
const list = (k, label, fields, blank, noun = "item") => ({ t: "list", k, label, fields, blank, noun });
const rows = (k, label, cols, blank, cell, noun = "row") => ({ t: "rows", k, label, cols, blank, cell, noun });

const moduleFields = [
  text("emoji", "Emoji"), text("title", "Title"), text("shot", "Screenshot name", "Used when uploading screenshots for this feature."),
  area("desc", "Description"), lines("subtopics", "Highlights", "One per line."), lines("steps", "How to use", "One step per line."),
];

export const SECTIONS = {
  brand: {
    fallback: BRAND,
    schema: obj([
      text("name", "Product name"), text("logo", "Product logo URL", "Optional logo shown in the main header and footer."),
      text("tagline", "Tagline"), text("company", "Company name (only if approved)"),
      heading("Footer Branding", "These fields affect the footer only; the main website header keeps its existing product name."),
      text("footerName", "Footer display name", "Short footer name; this does not change the main website header."),
      area("footerDescription", "Footer description"),
      companyLogo("footerCompanyLogo", "Footer company logo", "Upload a transparent JPG, PNG or WebP (up to 2 MB). The built-in official Raxwo logo is used when no custom logo is selected."),
      bool("showFooterCompanyLogo", "Show the company logo in the footer"),
      text("whatsapp", "WhatsApp number", "Country code, no plus sign. Leave blank if not approved."),
      text("phone", "Phone (shown on the page)"), text("email", "Contact email"), text("address", "Location (only if approved)"),
      text("seoTitle", "Marketing page title"), area("seoDescription", "Marketing page description"),
    ]),
  },
  hero: { fallback: HERO, schema: obj([area("headline", "Headline"), area("sub", "Intro text"), lines("rotating", "Rotating product lines", "One line at a time."), text("primaryCta", "Primary call to action"), text("secondaryCta", "Secondary call to action"), heading("Floating Sales Card"), obj([bool("enabled", "Enable card"), text("title", "Card title"), text("currency", "Currency (LKR or USD)"), num("amount", "Sales amount")])]) },
  stats: { fallback: STATS, schema: rows(null, "Numbers", ["Emoji", "Value", "Label"], ["", "", ""], false, "number") },
  plans: {
    fallback: CMS_PLANS,
    schema: list(null, "Plans", [text("id", "Id", "Letters only, no spaces."), text("emoji", "Emoji"), text("name", "Name"), area("description", "Plan description"), num("lkr", "Price in LKR per month", "Only enter approved monthly pricing."), num("usd", "Price in USD per month", "Only enter approved monthly pricing."), num("annualLkr", "Annual price in LKR", "Optional approved annual total. Leave blank if unavailable."), num("annualUsd", "Annual price in USD", "Optional approved annual total. Leave blank if unavailable."), text("for", "Who it is for"), lines("features", "Features", "One per line. Confirm package entitlements before publication."), bool("popular", "Highlight this package")],
      { id: "new", emoji: "", name: "New plan", description: "", lkr: null, usd: null, annualLkr: null, annualUsd: null, for: "", features: [], popular: false }, "plan"),
  },
  compare: {
    fallback: COMPARE,
    schema: rows(null, "Rows", ["Feature", "Package 1", "Package 2", "Package 3", "Package 4", "Package 5", "Package 6"], ["", "no", "no", "no", "no", "no", "no"], true, "row"),
  },
  faq: {
    fallback: FAQ,
    schema: list(null, "Questions and answers", [text("question", "Question"), area("answer", "Answer")], { question: "", answer: "" }, "question"),
  },
  why: { fallback: WHY_US, schema: rows(null, "Reasons", ["Emoji", "Title", "Text"], ["", "", ""], false, "reason") },
  stack: {
    fallback: STACK,
    schema: list(null, "Groups", [text("group", "Group name"), pairs("items", "Items", "One per line, written as: icon hint | technology name. The public logo is selected from the technology name; existing emoji entries remain compatible.")], { group: "New group", items: [] }, "group"),
  },
  about: {
    fallback: ABOUT,
    schema: obj([area("about", "About text", "Customer-facing introduction. Edit older wording here and save to update the public section; existing saved text is not changed automatically."), rows("values", "Our story, mission and vision", ["Emoji", "Title", "Text"], ["", "", ""], false, "value"), list("websites", "Websites", [text("name", "Name"), text("url", "Website link")], { name: "", url: "" }, "website")]),
  },
  roles: {
    fallback: ROLES,
    schema: list(null, "User roles", [text("id", "Id", "Letters only, no spaces."), text("emoji", "Emoji"), text("name", "Name"), area("intro", "Intro"), list("modules", "Features", moduleFields, { emoji: "", title: "New feature", shot: "new-feature", desc: "", subtopics: [], steps: [] }, "feature")],
      { id: "new-role", emoji: "", name: "New role", intro: "", modules: [] }, "role"),
  },
};

const clone = (v) => JSON.parse(JSON.stringify(v));
const cellText = (v) => (v === true ? "yes" : v === false ? "no" : String(v ?? ""));
const cellValue = (v) => (v.trim().toLowerCase() === "yes" ? true : v.trim().toLowerCase() === "no" ? false : v);

function Labeled({ label, hint, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

function CompanyLogoField({ label, hint, value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [previewFailed, setPreviewFailed] = useState(false);
  const previewSrc = previewFailed ? "/raxwo-logo.png" : (value || "/raxwo-logo.png");

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 2 * 1024 * 1024) {
      setError("Choose a JPG, PNG or WebP image up to 2 MB.");
      return;
    }

    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/portfolio/footer-company-logo", {
        method: "POST", body, credentials: "same-origin",
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) window.location.href = "/admin/login";
      if (!response.ok) throw new Error(data.error ?? "Could not upload the company logo");
      setPreviewFailed(false);
      onChange(data.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload the company logo");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex h-16 w-48 items-center justify-start rounded-lg bg-[#080b0a] px-3">
          <img src={previewSrc} alt="Raxwo — Next Level Tech logo preview" onError={() => setPreviewFailed(true)} className="max-h-12 max-w-full object-contain object-left" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="btn-admin-ghost relative cursor-pointer focus-within:ring-2 focus-within:ring-blue-600">
            <Icon name="upload" size={16} /> {uploading ? "Uploading…" : value ? "Replace logo" : "Upload logo"}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={uploading} className="sr-only" aria-label="Upload or replace footer company logo" />
          </label>
          {value && <button type="button" disabled={uploading} onClick={() => { setPreviewFailed(false); onChange(""); setError(""); }} className="btn-admin-ghost">Use official logo</button>}
          <span className="text-xs text-slate-500">{value ? "Custom logo staged" : "Built-in Raxwo logo"}</span>
        </div>
      </div>
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
      {value && <p className="text-xs font-medium text-emerald-700">Save changes to publish the selected logo.</p>}
      {error && <p role="alert" className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

function Leaf({ node, value, onChange }) {
  if (node.t === "companyLogo")
    return <CompanyLogoField label={node.label} hint={node.hint} value={value ?? ""} onChange={onChange} />;
  if (node.t === "bool")
    return (
      <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
        <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        {node.label}
      </label>
    );
  if (node.t === "num")
    return (
      <Labeled label={node.label} hint={node.hint}>
        <input type="number" min="0" className="field" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />
      </Labeled>
    );
  if (node.t === "area")
    return <Labeled label={node.label} hint={node.hint}><textarea rows={3} className="field" value={value ?? ""} onChange={(e) => onChange(e.target.value)} /></Labeled>;
  if (node.t === "lines")
    return <Labeled label={node.label} hint={node.hint}><textarea rows={4} className="field" value={(value ?? []).join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} /></Labeled>;
  if (node.t === "pairs")
    return (
      <Labeled label={node.label} hint={node.hint}>
        <textarea rows={4} className="field" value={(value ?? []).map(([a, b]) => `${a} | ${b}`).join("\n")}
          onChange={(e) => onChange(e.target.value.split("\n").map((l) => { const [a, ...b] = l.split("|"); return [a.trim(), b.join("|").trim()]; }))} />
      </Labeled>
    );
  return <Labeled label={node.label} hint={node.hint}><input className="field" value={value ?? ""} onChange={(e) => onChange(e.target.value)} /></Labeled>;
}

function Node({ node, value, onChange }) {
  if (node.t === "heading")
    return <div className="border-t border-slate-200 pt-4"><h3 className="text-sm font-semibold text-slate-900">{node.label}</h3>{node.hint && <p className="mt-1 text-xs text-slate-500">{node.hint}</p>}</div>;
  if (node.t === "obj")
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {node.fields.map((f) => (
          <div key={f.k ?? f.label} className={f.t === "heading" || f.t === "area" || f.t === "lines" || f.t === "pairs" || f.t === "list" || f.t === "rows" || f.t === "companyLogo" ? "sm:col-span-2" : ""}>
            <Node node={f} value={value?.[f.k]} onChange={(v) => onChange({ ...value, [f.k]: v })} />
          </div>
        ))}
      </div>
    );
  if (node.t === "list" || node.t === "rows") return <Rows node={node} value={value ?? []} onChange={onChange} />;
  return <Leaf node={node} value={value} onChange={onChange} />;
}

const mini = "rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 disabled:opacity-30";

function Rows({ node, value, onChange }) {
  const set = (i, v) => onChange(value.map((x, j) => (j === i ? v : x)));
  const move = (i, d) => {
    const to = i + d;
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    [next[i], next[to]] = [next[to], next[i]];
    onChange(next);
  };
  return (
    <div className="grid gap-3">
      {node.label && <p className="text-sm font-semibold text-slate-900">{node.label} <span className="font-normal text-slate-400">({value.length})</span></p>}
      {value.map((item, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{node.noun} {i + 1}</span>
            <span className="flex gap-1">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className={mini}>Up</button>
              <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} className={mini}>Down</button>
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className={`${mini} !text-red-500 hover:!bg-red-50 hover:!text-red-600`}>Remove</button>
            </span>
          </div>
          {node.t === "rows" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {node.cols.map((c, ci) => (
                <Labeled key={c} label={c}>
                  <input className="field" value={node.cell && ci > 0 ? cellText(item[ci]) : (item[ci] ?? "")}
                    onChange={(e) => set(i, node.cols.map((_, k) => (k === ci ? (node.cell && ci > 0 ? cellValue(e.target.value) : e.target.value) : (item[k] ?? ""))))} />
                </Labeled>
              ))}
            </div>
          ) : (
            <Node node={{ t: "obj", fields: node.fields }} value={item} onChange={(v) => set(i, v)} />
          )}
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, clone(node.blank)])}
        className="flex h-11 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 text-sm font-semibold text-slate-600 transition hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700">
        <Icon name="plus" size={16} /> Add {node.noun}
      </button>
    </div>
  );
}

/** Drops blank lines and blank pairs before saving. */
function strip(node, v) {
  if (node.t === "heading") return undefined;
  if (node.t === "lines") return (v ?? []).map((x) => x.trim()).filter(Boolean);
  if (node.t === "pairs") return (v ?? []).filter(([a, b]) => a || b);
  if (node.t === "obj") return Object.fromEntries(node.fields.filter((f) => f.t !== "heading").map((f) => [f.k, strip(f, v?.[f.k])]));
  if (node.t === "list") return (v ?? []).map((item) => strip({ t: "obj", fields: node.fields }, item));
  return v;
}

export function ContentEditor({ section, onDirty }) {
  const { content, reload } = usePortfolio();
  const toast = useToast();
  const cfg = SECTIONS[section];
  const saved = content[section];
  const initial = section === "brand" ? { ...cfg.fallback, ...(saved ?? {}) } : (saved ?? cfg.fallback);
  const [draft, setDraft] = useState(() => clone(initial));
  const [base, setBase] = useState(() => JSON.stringify(strip(cfg.schema, clone(initial))));
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(strip(cfg.schema, draft)) !== base;

  async function save() {
    setBusy(true);
    try {
      const data = strip(cfg.schema, draft);
      await api(`/api/admin/portfolio/content/${section}`, { method: "PUT", body: { data } });
      setBase(JSON.stringify(data));
      reload();
      toast("success", "Saved. The website now shows this.");
    } catch (e) {
      toast("error", errMsg(e));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    onDirty?.(dirty);
    return () => onDirty?.(false);
  }, [dirty]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty && !busy) save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }); // runs every render so it always saves the latest draft

  async function reset() {
    if (!window.confirm("Go back to the original text for this section?")) return;
    setBusy(true);
    try {
      await api(`/api/admin/portfolio/content/${section}`, { method: "DELETE" });
      const fresh = clone(cfg.fallback);
      setDraft(fresh);
      setBase(JSON.stringify(strip(cfg.schema, fresh)));
      reload();
      toast("success", "Restored the original.");
    } catch (e) {
      toast("error", errMsg(e));
    } finally {
      setBusy(false);
    }
  }

  function applyRecommendedStack() {
    if (dirty && !window.confirm("Replace the current Technology Stack draft with the corrected Hotel PMS stack? This only updates the draft until you save it.")) return;
    setDraft(clone(STACK));
    toast("success", "Corrected technology stack loaded into the draft. Save changes to publish it.");
  }

  return (
    <div className="space-y-4 pb-24">
      {section === "stack" && (
        <Card className="flex flex-col items-start justify-between gap-4 border-[#dce5dc] bg-[#fbfaf6] p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#123c32]">Corrected Hotel PMS technology list</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">Load the reviewed stack into this draft. Existing public content changes only after you save this section.</p>
          </div>
          <button type="button" disabled={busy} onClick={applyRecommendedStack} className="btn-admin-ghost shrink-0 border-[#c9a96e] text-[#123c32] hover:bg-[#f6f2e8]">
            Load corrected stack
          </button>
        </Card>
      )}
      <Card>
        <Node node={cfg.schema} value={draft} onChange={setDraft} />
      </Card>
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-lg shadow-slate-900/10 backdrop-blur">
        <div className="flex items-center gap-2 text-sm">
          {dirty ? <Badge tone="amber">Unsaved changes</Badge> : <Badge tone="green">All changes saved</Badge>}
          {saved ? <span className="hidden text-slate-400 sm:inline">Edited</span> : <span className="hidden text-slate-400 sm:inline">Using the original text</span>}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" disabled={busy || !saved} onClick={reset} className="btn-admin-ghost">Restore original</button>
          <button type="button" disabled={busy || !dirty} onClick={save} className="btn-admin">
            {busy ? (<><Spinner /> Saving…</>) : (<>Save changes <Kbd>Ctrl S</Kbd></>)}
          </button>
        </div>
      </div>
    </div>
  );
}
