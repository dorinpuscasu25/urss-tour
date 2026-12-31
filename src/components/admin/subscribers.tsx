"use client";
import { useRouter } from "next/navigation";
import { Download, Trash2 } from "lucide-react";
import { deleteSubscriber } from "@/server/admin-actions";
import { useRun, useUi } from "./ui";
import { when } from "@/lib/when";

export function SubscriberList({ rows }: { rows: { email: string; locale: string | null; createdAt: Date }[] }) {
  const router = useRouter();
  const { ask } = useUi();
  const { run } = useRun();
  const download = () => {
    // Un apostrof în față oprește Excel să trateze adresa ca pe o formulă.
    const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
    const csv = ["Email,Limba,Data", ...rows.map((r) => [r.email, r.locale ?? "", r.createdAt.toISOString().slice(0, 10)].map(cell).join(","))].join("\n");
    const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv" })), download: "abonati.csv" });
    link.click();
    URL.revokeObjectURL(link.href);
  };
  return <><div className="ad-list-top"><p>{rows.length === 1 ? "1 abonat" : `${rows.length} abonați`}</p><button className="ad-button" disabled={!rows.length} onClick={download}><Download size={16} />Descarcă pentru Excel</button></div>
    <div className="ad-card">{rows.length ? <ul className="ad-rows">{rows.map((r) => <li key={r.email}><div><span className="ad-avatar">{r.email[0].toUpperCase()}</span><span><strong>{r.email}</strong><small>{when(r.createdAt)} · {r.locale?.toUpperCase()}</small></span>
      <button className="ad-icon-button" aria-label={`Șterge ${r.email}`} title="Șterge" onClick={async () => { if (await ask({ title: `Ștergi ${r.email}?`, yes: "Șterge", danger: true }) && await run(() => deleteSubscriber(r.email), "Abonatul a fost șters.")) router.refresh(); }}><Trash2 size={17} /></button></div></li>)}</ul> : <p className="ad-empty">Nu s-a abonat încă nimeni.</p>}</div></>;
}
