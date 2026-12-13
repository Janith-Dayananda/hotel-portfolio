import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { api, errMsg } from "@/lib/client-api";
import { ROLES } from "@/components/mobixa/portfolioData";
import { usePortfolio } from "@/components/mobixa/adminTools";
import { Badge, Card, EmptyState, Field, Icon, Spinner } from "./ui";
import { useToast } from "./Toast";

const IMAGE = ["file", "Image", "file"];
const KINDS = {
  client: { noun: "logo", image: true, contain: true, fields: [["name", "Hotel or organization", "text", "Approved organization name"], IMAGE] },
  gallery: {
    noun: "photo",
    image: true,
    fields: [["title", "Caption", "text", "Describe the approved image"], ["galleryType", "Type", "select", [["system", "Hotel interface"], ["shop", "Hotel environment"]]], IMAGE],
  },
  screen: { noun: "screenshot", image: true, fields: [["title", "Feature", "select", []], ["device", "Device", "select", [["pc", "PC"], ["tab", "Tablet"], ["mobile", "Mobile"]]], IMAGE] },
  testimonial: {
    noun: "testimonial",
    fields: [["name", "Approved customer / role", "text", "Use an authorized attribution"], ["shop", "Hotel / organization", "text", "Use an approved organization name"], ["rating", "Rating", "select", [5, 4, 3, 2, 1].map((n) => [n, `${"★".repeat(n)}  ${n} out of 5`])], ["text", "Approved testimonial", "textarea", "Only publish approved customer feedback"]],
  },
  video: { noun: "video", fields: [["title", "Video title", "text", "Hotel PMS demonstration title"], ["youtube", "YouTube link", "text", "https://www.youtube.com/watch?v=…"], ["steps", "Steps beside the video (optional)", "textarea", "One step per line"]] },
  voice: { noun: "video", fields: [["name", "Approved speaker / role", "text", "Use an authorized attribution"], ["shop", "Hotel / organization", "text", "Use an approved organization name"], ["youtube", "YouTube link", "text", "https://www.youtube.com/watch?v=…"]] },
};

function ImageDrop({ name }) {
  const [preview, setPreview] = useState("");
  const [over, setOver] = useState(false);
  const ref = useRef(null);
  const pick = (file) => file && setPreview(URL.createObjectURL(file));
  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (e.dataTransfer.files[0]) {
          ref.current.files = e.dataTransfer.files;
          pick(e.dataTransfer.files[0]);
        }
      }}
      className={`flex min-h-[132px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-4 text-center transition focus-within:ring-4 focus-within:ring-blue-600/15 ${over ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"}`}
    >
      {preview ? (
        <img src={preview} alt="Selected file preview" className="max-h-32 rounded-lg object-contain" />
      ) : (
        <>
          <Icon name="upload" size={22} className="text-slate-400" />
          <span className="text-sm font-medium text-slate-700">Drop an image here, or click to browse</span>
          <span className="text-xs text-slate-400">JPG, PNG or WebP, up to 2 MB</span>
        </>
      )}
      <input ref={ref} name={name} type="file" accept="image/jpeg,image/png,image/webp" required className="sr-only" onChange={(e) => pick(e.target.files[0])} />
    </label>
  );
}

function Thumb({ item, cfg, onDelete, confirming, setConfirming }) {
  const ytThumb = item.youtube ? `https://img.youtube.com/vi/${item.youtube}/mqdefault.jpg` : "";
  return (
    <motion.li layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {(cfg.image || ytThumb) && (
        <div className={`aspect-[4/3] ${cfg.contain ? "bg-slate-50 p-4" : "bg-slate-100"}`}>
          <img src={cfg.image ? item.imageUrl : ytThumb} alt="" loading="lazy" className={`h-full w-full ${cfg.contain ? "object-contain" : "object-cover"}`} />
        </div>
      )}
      <div className="p-3.5">
        {item.kind === "testimonial" && <p className="mb-1 text-amber-400">{"★".repeat(item.rating)}</p>}
        <p className="truncate text-sm font-semibold text-slate-900">{item.title || item.name}</p>
        {item.kind === "testimonial" && <p className="mt-1 line-clamp-3 text-sm text-slate-600">“{item.text}”</p>}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {item.shop && <span className="text-xs text-slate-500">{item.shop}</span>}
          {item.device && <Badge tone="blue">{item.device === "pc" ? "PC" : item.device === "tab" ? "Tablet" : "Mobile"}</Badge>}
          {item.galleryType && <Badge tone={item.galleryType === "shop" ? "green" : "slate"}>{item.galleryType === "shop" ? "Hotel environment" : "Hotel interface"}</Badge>}
          {item.kind === "video" && <Badge tone="slate">{item.steps?.length ?? 0} steps</Badge>}
        </div>
        <div className="mt-3 flex justify-end">
          {confirming ? (
            <span className="flex items-center gap-2 text-sm">
              <button type="button" onClick={() => setConfirming(null)} className="font-medium text-slate-500 hover:text-slate-800">Cancel</button>
              <button type="button" onClick={onDelete} className="rounded-md bg-red-600 px-2.5 py-1 font-semibold text-white hover:bg-red-700">Delete</button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirming(item.id)} className="flex items-center gap-1 rounded-md px-2 py-1 text-sm font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-600">
              <Icon name="trash" size={15} /> Remove
            </button>
          )}
        </div>
      </div>
    </motion.li>
  );
}

export function ItemsPanel({ kind }) {
  const { items, content, reload } = usePortfolio();
  const toast = useToast();
  const cfg = KINDS[kind];
  const list = items.filter((i) => i.kind === kind);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(null);
  const [formKey, setFormKey] = useState(0);

  // Screenshots can target any feature, including ones added in "Features by role".
  const shots = [...new Set(["customer-home", "staff-dashboard", ...(content.roles ?? ROLES).flatMap((r) => r.modules.map((m) => m.shot))])];
  const fields = kind === "screen" ? cfg.fields.map((f) => (f[0] === "title" ? ["title", "Feature", "select", shots.map((s) => [s, s])] : f)) : cfg.fields;

  async function add(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = new FormData(e.currentTarget);
      body.set("kind", kind);
      const res = await fetch("/api/admin/portfolio", { method: "POST", body, credentials: "same-origin" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not save");
      setFormKey((k) => k + 1);
      reload();
      toast("success", `Added. It is now live on the website.`);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    try {
      await api(`/api/admin/portfolio/${item.id}`, { method: "DELETE" });
      setConfirming(null);
      reload();
      toast("success", "Removed.");
    } catch (err) {
      toast("error", errMsg(err));
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="order-2 xl:order-1">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">{list.length ? `${list.length} added` : "Nothing added yet"}</h3>
          {list.length > 0 ? <Badge tone="green">Showing configured content</Badge> : <Badge tone="slate">No items configured</Badge>}
        </div>
        {list.length === 0 ? (
          <EmptyState icon="image" title={`No ${cfg.noun}s configured`}>This section stays empty on the public website until approved {cfg.noun} content is added.</EmptyState>
        ) : (
          <ul className={`grid gap-4 ${cfg.image ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2"}`}>
            <AnimatePresence mode="popLayout">
              {list.map((it) => (
                <Thumb key={it.id} item={it} cfg={cfg} confirming={confirming === it.id} setConfirming={setConfirming} onDelete={() => remove(it)} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <Card title={`Add a ${cfg.noun}`} className="order-1 xl:sticky xl:top-24 xl:order-2 xl:self-start">
        {kind === "screen" && <p className="mb-3 rounded-lg bg-blue-50 p-3 text-xs leading-relaxed text-blue-900">Hero screenshot keys: <code>customer-home</code> and <code>staff-dashboard</code>. An uploaded PC staff dashboard becomes the main preview; otherwise the PC customer website is the main preview. The other key appears as the secondary view. Upload each device size separately and use approved synthetic demo data.</p>}
        <form key={formKey} onSubmit={add} className="flex flex-col gap-4">
          {fields.map(([name, label, type = "text", extra]) => (
            <Field key={name} label={label} htmlFor={`f-${name}`}>
              {type === "file" ? (
                <ImageDrop name={name} />
              ) : type === "select" ? (
                <select id={`f-${name}`} name={name} className="field">{extra.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              ) : type === "textarea" ? (
                <textarea id={`f-${name}`} name={name} rows={3} className="field" placeholder={extra} required={name !== "steps"} />
              ) : (
                <input id={`f-${name}`} name={name} required maxLength={120} className="field" placeholder={extra} />
              )}
            </Field>
          ))}
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}
          <button disabled={busy} className="btn-admin">
            {busy ? (<><Spinner /> Saving…</>) : (<><Icon name="plus" size={16} /> Add {cfg.noun}</>)}
          </button>
        </form>
      </Card>
    </div>
  );
}
