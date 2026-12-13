import { useMemo, useState } from "react";
import { Badge, Card, EmptyState, Icon, PageHeader, initials, relTime } from "./ui";
import { actionTone } from "./adminMeta";

export function ActivityView({ initial }) {
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const types = useMemo(() => ["all", ...Array.from(new Set(initial.map((a) => a.resourceType).filter(Boolean)))], [initial]);
  const rows = initial.filter(
    (a) => (type === "all" || a.resourceType === type) && `${a.action} ${a.detail} ${a.adminEmail}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <>
      <PageHeader title="Activity log" subtitle="Every sign in and change made in the admin panel. The latest 200 entries are kept." />
      <Card flush>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <label className="relative min-w-[200px] flex-1">
            <span className="sr-only">Search activity</span>
            <input className="field !pl-9" placeholder="Search activity…" value={q} onChange={(e) => setQ(e.target.value)} />
            <Icon name="activity" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          </label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by type">
            {types.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`h-9 rounded-lg px-3 text-sm font-medium capitalize transition ${type === t ? "bg-blue-600 text-white shadow-sm" : "border border-slate-200 text-slate-600 hover:bg-slate-50"}`}
              >
                {t === "all" ? "All" : t}
              </button>
            ))}
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState icon="activity" title="No activity found">Try a different search or filter.</EmptyState>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3 font-semibold">Admin</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                  <th className="px-5 py-3 font-semibold">Detail</th>
                  <th className="px-5 py-3 text-right font-semibold">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((a) => (
                  <tr key={a.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">{initials(a.adminEmail)}</span>
                        <span className="max-w-[180px] truncate text-slate-700">{a.adminEmail}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3"><Badge tone={actionTone(a.action)}>{a.action}</Badge></td>
                    <td className="max-w-[320px] truncate px-5 py-3 text-slate-600">{a.detail || "—"}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-slate-500" title={new Date(a.createdAt).toLocaleString()}>{relTime(a.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
