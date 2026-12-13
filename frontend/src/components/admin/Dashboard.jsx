import { Link, useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import { Badge, Card, EmptyState, Icon, relTime } from "./ui";
import { META, actionTone } from "./adminMeta";

const STATS = [
  ["client", "Client logos", "users"],
  ["gallery", "Gallery photos", "image"],
  ["screen", "Screenshots", "image"],
  ["testimonial", "Testimonials", "quote"],
  ["video", "Feature videos", "video"],
  ["voice", "Voice videos", "video"],
];

const QUICK = [
  ["plans", "Change pricing"],
  ["testimonial", "Add a testimonial"],
  ["screen", "Upload screenshots"],
  ["client", "Add an approved hotel logo"],
  ["brand", "Update contact details"],
  ["roles", "Edit features by role"],
];

export function Dashboard({ items, content, activity }) {
  const { admin } = useOutletContext();
  const count = (k) => items.filter((i) => i.kind === k).length;
  const done = STATS.filter(([k]) => count(k) > 0).length;
  const edited = Object.keys(content).length;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="hotel-admin-welcome relative mb-6 overflow-hidden rounded-2xl p-6 text-white shadow-lg sm:p-8"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-sky-300/25 blur-3xl" />
        <p className="relative text-sm text-blue-100">{new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="relative mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          {greeting}, {admin.name || "Admin"}
        </h1>
        <p className="relative mt-2 max-w-xl text-sm text-blue-100/90">
          {done === STATS.length
            ? "Every section of the website is using your own content."
            : `${STATS.length - done} media section${STATS.length - done === 1 ? " is" : "s are"} still empty. Add approved Hotel PMS content when available.`}
        </p>
        <div className="relative mt-5 flex flex-wrap gap-3">
          <Link to="/admin/portfolio" className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50">
            <Icon name="content" size={16} /> Edit website
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/30 px-4 text-sm font-semibold transition hover:bg-white/10">
            View live site <Icon name="external" size={15} />
          </a>
        </div>
      </motion.section>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[...STATS.slice(0, 3), ["sections", "Text sections edited", "text"]].map(([k, label, icon], i) => (
          <motion.div
            key={k}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Icon name={icon} />
            </span>
            <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">{k === "sections" ? `${edited}/10` : count(k)}</p>
            <p className="mt-0.5 text-sm text-slate-500">{label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card title="Setup checklist" subtitle={`${done} of ${STATS.length} media sections have your own content`}>
            <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100">
              <motion.div initial={{ width: 0 }} animate={{ width: `${(done / STATS.length) * 100}%` }} transition={{ duration: 0.8 }} className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-700" />
            </div>
            <ul className="divide-y divide-slate-100">
              {STATS.map(([k, label, icon]) => (
                <li key={k}>
                  <Link to={`/admin/portfolio?tab=${k}`} className="group flex items-center gap-3 py-3">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${count(k) ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                      <Icon name={count(k) ? "check" : icon} />
                    </span>
                    <span className="flex-1 text-sm font-medium text-slate-800 group-hover:text-blue-700">{META[k][0] ?? label}</span>
                    {count(k) ? <Badge tone="green">{count(k)} added</Badge> : <Badge tone="amber">Sample content</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Quick actions">
            <div className="grid gap-3 sm:grid-cols-2">
              {QUICK.map(([k, label]) => (
                <Link key={k} to={`/admin/portfolio?tab=${k}`} className="group flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 transition hover:border-blue-300 hover:bg-blue-50/50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Icon name={META[k][2]} />
                  </span>
                  <span className="text-sm font-medium text-slate-800">{label}</span>
                  <Icon name="plus" size={15} className="ml-auto text-slate-300 transition group-hover:text-blue-600" />
                </Link>
              ))}
            </div>
          </Card>
        </div>

        <Card
          title="Recent activity"
          action={
            <Link to="/admin/activity" className="text-sm font-medium text-blue-600 hover:text-blue-700">
              View all
            </Link>
          }
        >
          {activity.length === 0 ? (
            <EmptyState icon="activity" title="Nothing yet">Changes you make will show up here.</EmptyState>
          ) : (
            <ol className="relative space-y-5 border-l border-slate-200 pl-5">
              {activity.map((a) => (
                <li key={a.id} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-blue-500 ring-4 ring-white" />
                  <div className="flex items-center gap-2">
                    <Badge tone={actionTone(a.action)}>{a.action}</Badge>
                    <span className="text-xs text-slate-400">{relTime(a.createdAt)}</span>
                  </div>
                  {a.detail && <p className="mt-1 truncate text-sm text-slate-600">{a.detail}</p>}
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </>
  );
}
