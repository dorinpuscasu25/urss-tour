"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { translatables } from "@/blocks/fields";
import { allGroups } from "@/lib/settings-defs";
import { docTranslatables, missing } from "@/lib/translation";
import { getPath, localeNames, setPath, type DocContent, type L, type Props, type Kind } from "@/lib/types";
import { publishDocument, saveDraft, saveSettings } from "@/server/admin-actions";
import { RichEditor } from "./rich-editor";
import { PageTitle, useRun } from "./ui";

type Target = { type: "settings"; key: string; name: string } | { type: "doc"; id: string; kind: Kind; rev: number; dirty: boolean; name: string };
export function TranslationForm({ target, initial }: { target: Target; initial: Props | DocContent }) {
  const router = useRouter();
  const { run, busy } = useRun();
  const [value, setValue] = useState<Props>(initial);
  const [saved, setSaved] = useState<Props>(initial);
  const [rev, setRev] = useState(target.type === "doc" ? target.rev : 0);
  const [draft, setDraft] = useState(target.type === "doc" && target.dirty);
  const [only, setOnly] = useState(false);
  const [frozen, setFrozen] = useState<string[]>([]);
  const items = target.type === "doc" ? docTranslatables(target.kind, value as DocContent) : translatables(allGroups.find((g) => g.key === target.key)!.fields, value);
  const changed = value !== saved;
  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);
  const set = (path: string, locale: "ro" | "en" | "ru", next: string) => setValue((v) => setPath(v, path, { ...(getPath(v, path) as L), [locale]: next }));
  async function store(publish: boolean) {
    if (target.type === "settings") { if (await run(() => saveSettings(target.key, value), "Salvat. Se vede deja pe site.")) { setSaved(value); router.refresh(); } return; }
    const result = await run(() => (publish ? publishDocument : saveDraft)(target.id, rev, value as DocContent), publish ? "Publicat. Traducerile se văd pe site." : "Ciorna a fost salvată.");
    if (result) { setRev(result.rev); setSaved(value); setDraft(!publish); router.refresh(); }
  }
  // Rândurile rămân pe loc cât timp completezi, chiar dacă nu mai sunt „lipsă”.
  const shown = only ? items.filter((i) => frozen.includes(i.path)) : items;
  return <>
    <PageTitle eyebrow="Traduceri" title={target.name} description={`Lipsesc ${missing(items, "en")} texte în engleză și ${missing(items, "ru")} în rusă.`} action={<label className="ad-toggle"><input type="checkbox" role="switch" checked={only} onChange={(e) => { setOnly(e.target.checked); setFrozen(items.filter((i) => !i.value.en?.trim() || !i.value.ru?.trim()).map((i) => i.path)); }} /><i /><span>Doar ce lipsește</span></label>} />
    <div className="ad-card ad-translate">
      <div className="ad-translate-head">{(["ro", "en", "ru"] as const).map((l) => <strong key={l}>{localeNames[l]}</strong>)}</div>
      {!shown.length && <p className="ad-empty">Totul este tradus.</p>}
      {shown.map((item) => <div className="ad-translate-row" key={item.path}><p>{item.label}</p>{(["ro", "en", "ru"] as const).map((l) => <div key={l} className={l !== "ro" && !item.value[l]?.trim() ? "is-missing" : ""}>
        {item.rich ? <RichEditor label={`${item.label}, ${localeNames[l]}`} value={item.value[l] ?? ""} onChange={(html) => set(item.path, l, html)} />
          : <textarea lang={l} aria-label={`${item.label}, ${localeNames[l]}`} rows={item.long ? Math.min(8, Math.ceil((item.value.ro?.length ?? 0) / 38) + 1) : 1} value={item.value[l] ?? ""} placeholder={l === "ro" ? "" : "Scrie traducerea…"} onChange={(e) => set(item.path, l, e.target.value)} />}</div>)}</div>)}
      <div className="ad-save-bar"><span>{changed ? "Ai modificări nesalvate" : draft ? "Salvat ca ciornă, nepublicat" : "Totul este salvat"}</span>
        {target.type === "doc" && <button className="ad-button" disabled={!changed || busy} onClick={() => store(false)}>Salvează ca ciornă</button>}
        <button className="ad-button ad-button-primary" disabled={busy || (!changed && !draft)} onClick={() => store(true)}>{target.type === "doc" ? "Publică" : "Salvează"}</button></div>
    </div>
  </>;
}
