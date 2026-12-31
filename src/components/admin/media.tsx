"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import NextImage from "next/image";
import { Check, ImagePlus, Search, Trash2, Upload } from "lucide-react";
import { deleteMedia, listMedia, mediaUsage, renameMedia } from "@/server/admin-actions";
import { Modal, useRun, useUi } from "./ui";
import { when } from "@/lib/when";

export type MediaItem = { id: string; name: string; url: string; width: number | null; height: number | null; size: number | null; createdAt: Date };

/** Biblioteca de imagini: încarci cu drag & drop, cauți, alegi sau administrezi. */
export function MediaLibrary({ initial, onPick, current }: { initial?: MediaItem[]; onPick?: (item: MediaItem) => void; current?: string }) {
  const { toast, ask } = useUi();
  const { run } = useRun();
  const [items, setItems] = useState<MediaItem[] | null>(initial ?? null);
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(0);
  const [over, setOver] = useState(false);
  const [open, setOpen] = useState<MediaItem | null>(null);
  const [used, setUsed] = useState<string[] | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!initial) listMedia().then(setItems, () => { setItems([]); toast("Nu am putut încărca fotografiile.", { bad: true }); }); }, [initial, toast]);

  const upload = useCallback(async (files: File[]) => {
    if (!files.length) return;
    setUploading((n) => n + files.length);
    let last: MediaItem | null = null;
    for (const file of files) {
      const body = new FormData();
      body.append("file", file);
      try {
        const response = await fetch("/api/media", { method: "POST", body });
        const result = await response.json().catch(() => ({ error: "Fotografia nu a putut fi încărcată. Poate este prea mare." }));
        if (!response.ok) toast(`${file.name}: ${result.error}`, { bad: true });
        else { last = result; setItems((list) => [result, ...(list ?? [])]); }
      } catch { toast(`${file.name}: nu am putut lua legătura cu serverul.`, { bad: true }); }
      setUploading((n) => n - 1);
    }
    if (last && onPick && files.length === 1) onPick(last);
    else if (last) toast(files.length === 1 ? "Fotografia a fost încărcată." : "Fotografiile au fost încărcate.");
  }, [onPick, toast]);

  const shown = items?.filter((i) => i.name.toLowerCase().includes(query.toLowerCase()));
  const show = (item: MediaItem) => { setOpen(item); setUsed(null); mediaUsage(item.url).then(setUsed, () => setUsed([])); };

  return <div className={`ad-media ${over ? "is-over" : ""}`}
    onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }}
    onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }}
    onDrop={(e) => { if (!e.dataTransfer.files.length) return; e.preventDefault(); setOver(false); upload([...e.dataTransfer.files]); }}>
    <div className="ad-media-bar">
      <button type="button" className="ad-upload" onClick={() => input.current?.click()} disabled={uploading > 0}><Upload size={20} /><span><strong>{uploading > 0 ? `Se încarcă… (${uploading})` : "Încarcă fotografii"}</strong>Trage-le aici sau apasă ca să le alegi din calculator</span></button>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { upload([...(e.target.files ?? [])]); e.target.value = ""; }} />
      <label className="ad-search"><Search size={17} /><input type="search" placeholder="Caută după nume…" aria-label="Caută fotografii" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
    </div>
    {!shown ? <p className="ad-empty">Se încarcă fotografiile…</p> : !shown.length ? <p className="ad-empty">{query ? "Nicio fotografie cu acest nume." : "Nu ai încă fotografii."}</p>
      : <div className="ad-media-grid">{shown.map((item) => <button type="button" key={item.id} className={item.url === current ? "is-current" : ""} onClick={() => (onPick ? onPick(item) : show(item))}>
        <span><NextImage src={item.url} alt="" fill sizes="220px" />{item.url === current && <i><Check size={16} /></i>}</span><small>{item.name}</small></button>)}</div>}
    {open && <Modal title="Fotografie" onClose={() => setOpen(null)}>
      <div className="ad-media-detail"><div><NextImage src={open.url} alt={open.name} fill sizes="600px" /></div>
        <label>Nume<input defaultValue={open.name} onBlur={(e) => { const name = e.target.value.trim(); if (name && name !== open.name) run(() => renameMedia(open.id, name), "Numele a fost salvat.").then((ok) => ok && setItems((l) => l!.map((i) => (i.id === open.id ? { ...i, name } : i)))); }} /></label>
        <p>{open.width ? `${open.width} × ${open.height} px · ${Math.round((open.size ?? 0) / 1024)} KB · ` : "Fotografie de pe Unsplash · "}{when(open.createdAt)}</p>
        <p>{used === null ? "Verific unde este folosită…" : used.length ? <>Folosită în: <strong>{used.join(", ")}</strong></> : "Nu este folosită nicăieri."}</p>
        <button className="ad-button ad-button-danger" disabled={!used || used.length > 0} onClick={async () => {
          if (!(await ask({ title: "Ștergi fotografia?", text: "Nu mai poate fi recuperată.", yes: "Șterge", danger: true }))) return;
          if (await run(() => deleteMedia(open.id), "Fotografia a fost ștearsă.")) { setItems((l) => l!.filter((i) => i.id !== open.id)); setOpen(null); }
        }}><Trash2 size={16} />Șterge</button></div>
    </Modal>}
  </div>;
}

export function MediaPicker({ current, onPick, onClose }: { current?: string; onPick: (url: string) => void; onClose: () => void }) {
  return <Modal title="Alege o fotografie" onClose={onClose} wide><MediaLibrary current={current} onPick={(item) => { onPick(item.url); onClose(); }} /></Modal>;
}

export function ImageInput({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [open, setOpen] = useState(false);
  return <div className="ad-image-input">
    <button type="button" onClick={() => setOpen(true)} className={value ? "has-image" : ""}>{value ? <NextImage src={value} alt="" fill sizes="320px" /> : <><ImagePlus size={24} /><span>Alege o fotografie</span></>}</button>
    {value && <div><button type="button" className="ad-button ad-button-small" onClick={() => setOpen(true)}>Schimbă</button><button type="button" className="ad-button ad-button-small" onClick={() => onChange("")}>Scoate</button></div>}
    {open && <MediaPicker current={value} onPick={onChange} onClose={() => setOpen(false)} />}
  </div>;
}
