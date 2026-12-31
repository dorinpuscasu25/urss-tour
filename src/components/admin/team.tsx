"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Plus, Trash2 } from "lucide-react";
import { addAdmin, changeOwnPassword, removeAdmin, resetAdminPassword, updateProfile } from "@/server/admin-actions";
import { Modal, useRun, useUi } from "./ui";
import { when } from "@/lib/when";

const generate = () => { const letters = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; return Array.from(crypto.getRandomValues(new Uint32Array(14)), (n) => letters[n % letters.length]).join(""); };
function PasswordField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <label className="ad-field">Parolă<span className="ad-inline"><input required minLength={10} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} /><button type="button" className="ad-button" onClick={() => onChange(generate())}>Generează</button></span><small>Cel puțin 10 caractere. Copiaz-o acum: nu o mai poți vedea după salvare.</small></label>;
}
export function Team({ rows, me }: { rows: { id: string; name: string; email: string; lastLoginAt: Date | null }[]; me: string }) {
  const router = useRouter();
  const { ask } = useUi();
  const { run, busy } = useRun();
  const [adding, setAdding] = useState(false);
  const [reset, setReset] = useState<{ id: string; name: string } | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  return <>
    <div className="ad-list-top"><p>{rows.length === 1 ? "1 administrator" : `${rows.length} administratori`}</p><button className="ad-button ad-button-primary" onClick={() => { setForm({ name: "", email: "", password: "" }); setAdding(true); }}><Plus size={16} />Adaugă administrator</button></div>
    <div className="ad-card"><ul className="ad-rows">{rows.map((a) => <li key={a.id}><div><span className="ad-avatar">{a.name[0]?.toUpperCase()}</span><span><strong>{a.name}{a.id === me && " (tu)"}</strong><small>{a.email} · {a.lastLoginAt ? `ultima logare ${when(a.lastLoginAt)}` : "nu s-a logat încă"}</small></span>
      {a.id !== me && <><button className="ad-button ad-button-small" onClick={() => { setForm({ ...form, password: "" }); setReset(a); }}><KeyRound size={15} />Parolă nouă</button>
        <button className="ad-icon-button" title="Șterge" aria-label={`Șterge ${a.name}`} onClick={async () => { if (await ask({ title: `Ștergi accesul pentru ${a.name}?`, text: "Persoana este scoasă imediat din admin. Ce a editat rămâne pe site.", yes: "Șterge", danger: true }) && await run(() => removeAdmin(a.id), "Accesul a fost șters.")) router.refresh(); }}><Trash2 size={17} /></button></>}</div></li>)}</ul></div>
    {adding && <Modal title="Adaugă administrator" onClose={() => setAdding(false)} small><form onSubmit={async (e) => { e.preventDefault(); if (await run(() => addAdmin(form), "Administratorul a fost adăugat. Trimite-i emailul și parola.")) { setAdding(false); router.refresh(); } }}>
      <label className="ad-field">Nume<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="ad-field">Email<input required type="email" autoComplete="off" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
      <PasswordField value={form.password} onChange={(password) => setForm({ ...form, password })} />
      <div className="ad-modal-actions"><button type="button" className="ad-button" onClick={() => setAdding(false)}>Renunță</button><button className="ad-button ad-button-primary" disabled={busy}>Adaugă</button></div></form></Modal>}
    {reset && <Modal title={`Parolă nouă pentru ${reset.name}`} onClose={() => setReset(null)} small><form onSubmit={async (e) => { e.preventDefault(); if (await run(() => resetAdminPassword(reset.id, form.password), "Parola a fost schimbată.")) setReset(null); }}>
      <p>Persoana este scoasă din cont pe toate dispozitivele și intră cu parola nouă.</p><PasswordField value={form.password} onChange={(password) => setForm({ ...form, password })} />
      <div className="ad-modal-actions"><button type="button" className="ad-button" onClick={() => setReset(null)}>Renunță</button><button className="ad-button ad-button-primary" disabled={busy}>Schimbă parola</button></div></form></Modal>}
  </>;
}
export function Profile({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const { run, busy } = useRun();
  return <div className="ad-profile">
    <form className="ad-card" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (await run(() => updateProfile({ name: String(f.get("name")), email: String(f.get("email")) }), "Datele au fost salvate.")) router.refresh(); }}><h2>Datele mele</h2>
      <label className="ad-field">Nume<input name="name" required defaultValue={name} /></label><label className="ad-field">Email<input name="email" type="email" required defaultValue={email} /></label><button className="ad-button ad-button-primary" disabled={busy}>Salvează</button></form>
    <form className="ad-card" onSubmit={async (e) => { e.preventDefault(); const form = e.currentTarget, f = new FormData(form); if (await run(() => changeOwnPassword(String(f.get("current")), String(f.get("next"))), "Parola a fost schimbată.")) form.reset(); }}><h2>Schimbă parola</h2>
      <label className="ad-field">Parola actuală<input name="current" type="password" autoComplete="current-password" required /></label><label className="ad-field">Parola nouă<input name="next" type="password" autoComplete="new-password" minLength={10} required /><small>Cel puțin 10 caractere. Te scoate din cont pe celelalte dispozitive.</small></label><button className="ad-button ad-button-primary" disabled={busy}>Schimbă parola</button></form>
  </div>;
}
