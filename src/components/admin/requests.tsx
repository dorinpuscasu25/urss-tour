"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Mail, Phone, Trash2 } from "lucide-react";
import type { requests } from "@/server/schema";
import { deleteRequest, updateRequest } from "@/server/admin-actions";
import { useRun, useUi } from "./ui";
import { when } from "@/lib/when";

type Row = typeof requests.$inferSelect;
const states = { new: "Nouă", progress: "În lucru", done: "Rezolvată" } as const;
export function RequestList({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const { ask } = useUi();
  const { run } = useRun();
  const [filter, setFilter] = useState<"all" | keyof typeof states>("all");
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { const id = window.location.hash.slice(1); if (id) { setOpen(id); document.getElementById(id)?.scrollIntoView({ block: "center" }); } }, []);
  const shown = rows.filter((r) => filter === "all" || r.status === filter);
  const change = async (id: string, value: Parameters<typeof updateRequest>[1], text: string) => { if (await run(() => updateRequest(id, value), text)) router.refresh(); };
  return <>
    <div className="ad-segment ad-filter" role="group" aria-label="Filtrează cererile">{(["all", "new", "progress", "done"] as const).map((s) => <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>{s === "all" ? "Toate" : { new: "Noi", progress: "În lucru", done: "Rezolvate" }[s]} ({s === "all" ? rows.length : rows.filter((r) => r.status === s).length})</button>)}</div>
    <div className="ad-card ad-requests">{!shown.length && <p className="ad-empty">Nicio cerere aici.</p>}{shown.map((r) => <article key={r.id} id={r.id} className={open === r.id ? "is-open" : ""}>
      <button aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)}><span className="ad-avatar">{r.name[0]?.toUpperCase()}</span><span><strong>{r.name}</strong><small>{r.tour || "Fără tur ales"} · {when(r.createdAt)}</small></span><em className={`ad-badge ${r.status === "new" ? "is-red" : r.status === "done" ? "is-live" : "is-sand"}`}>{states[r.status]}</em><ChevronDown size={18} /></button>
      {open === r.id && <div className="ad-request-body">
        <dl>{([["Data dorită", r.date && new Date(`${r.date}T12:00`).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" })], ["Persoane", r.guests], ["Limba", r.language], ["Email", r.email], ["Telefon", r.phone]] as const).map(([k, v]) => v && <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {r.message && <blockquote>{r.message}</blockquote>}
        <label className="ad-field">Notița ta (nu o vede clientul)<textarea defaultValue={r.note ?? ""} rows={2} onBlur={(e) => { if (e.target.value !== (r.note ?? "")) change(r.id, { note: e.target.value }, "Notița a fost salvată."); }} /></label>
        <div className="ad-request-actions"><div className="ad-segment" role="group" aria-label="Starea cererii">{(Object.keys(states) as (keyof typeof states)[]).map((s) => <button key={s} aria-pressed={r.status === s} onClick={() => change(r.id, { status: s }, `Marcată: ${states[s].toLowerCase()}.`)}>{states[s]}</button>)}</div>
          <a className="ad-button" href={`mailto:${r.email}?subject=${encodeURIComponent(r.tour ? `Red Route: ${r.tour}` : "Red Route")}`}><Mail size={16} />Scrie-i</a>{r.phone && <a className="ad-button" href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}><Phone size={16} />Sună</a>}
          <button className="ad-icon-button" title="Șterge" aria-label="Șterge cererea" onClick={async () => { if (await ask({ title: `Ștergi cererea de la ${r.name}?`, text: "Nu mai poate fi recuperată.", yes: "Șterge", danger: true }) && await run(() => deleteRequest(r.id), "Cererea a fost ștearsă.")) router.refresh(); }}><Trash2 size={17} /></button></div>
      </div>}</article>)}</div>
  </>;
}
