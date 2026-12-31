"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, ExternalLink, Eye, EyeOff, FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { createDocument, deleteDocument, duplicateDocument, reorderDocuments, setTourVisible, unpublishDocument } from "@/server/admin-actions";
import { docUrl, type Kind } from "@/lib/types";
import { Sortable, SortableRow, arrayMove } from "./sortable";
import { Modal, useRun, useUi } from "./ui";

export type DocRow = { id: string; kind: Kind; slug: string; title: string; image: string; detail: string; locked: boolean; published: boolean; dirty: boolean; visible: boolean };
const templates = [["simple", "Pagină cu text", "Titlu și text. Bună pentru reguli sau informații."], ["present", "Pagină de prezentare", "Titlu, fotografie cu text, avantaje și un îndemn."], ["cover", "Pagină cu copertă", "Fotografie mare, coloane, galerie și formular."]];

export function DocumentList({ kind, rows, create }: { kind: Kind; rows: DocRow[]; create?: boolean }) {
  const router = useRouter();
  const { ask } = useUi();
  const { run, busy } = useRun();
  const [order, setOrder] = useState(rows);
  const [adding, setAdding] = useState(!!create);
  const [name, setName] = useState("");
  const [template, setTemplate] = useState(kind === "tour" ? rows[0]?.id ?? "" : "present");
  useEffect(() => setOrder(rows), [rows]);
  const tour = kind === "tour";
  const page = kind === "page";
  const words = { page: { add: "Pagină nouă", name: "Numele paginii", example: "de ex. Întrebări frecvente" }, tour: { add: "Tur nou", name: "Numele turului", example: "de ex. Drumul vinului" }, article: { add: "Articol nou", name: "Titlul articolului", example: "de ex. Ce să mănânci în Chișinău" } }[kind];

  const row = (d: DocRow, handle?: React.ReactNode) => {
    const url = docUrl(kind, d.slug);
    return <>
      {handle}
      <Link href={`/admin/editor/${d.id}`} className="ad-doc-main"><span className="ad-thumb">{d.image ? <Image src={d.image} alt="" fill sizes="80px" /> : <FileText size={20} />}</span><span><strong>{d.title}</strong><small>{d.slug === "404" ? "Apare la o adresă greșită" : url}{d.detail && ` · ${d.detail}`}</small></span></Link>
      <span className="ad-doc-state">{!d.published ? <em className="ad-badge">Ciornă</em> : !page && !d.visible ? <em className="ad-badge">Ascuns</em> : <em className="ad-badge is-live">Pe site</em>}{d.published && d.dirty && <em className="ad-badge is-sand">Modificări nepublicate</em>}</span>
      <span className="ad-row-actions">
        <Link className="ad-button ad-button-small" href={`/admin/editor/${d.id}`}><Pencil size={15} />Editează</Link>
        {!page && <button className="ad-icon-button" title={d.visible ? "Ascunde de pe site" : "Arată pe site"} aria-label={d.visible ? "Ascunde de pe site" : "Arată pe site"} disabled={busy} onClick={async () => { if (await run(() => setTourVisible(d.id, !d.visible), d.visible ? "Nu mai apare pe site." : "Apare pe site.")) router.refresh(); }}>{d.visible ? <Eye size={17} /> : <EyeOff size={17} />}</button>}
        {page && !d.locked && d.published && <button className="ad-icon-button" title="Scoate de pe site" aria-label="Scoate de pe site" disabled={busy} onClick={async () => { if (await ask({ title: `Scoți „${d.title}” de pe site?`, text: "Pagina rămâne aici ca ciornă și o poți publica din nou.", yes: "Scoate de pe site" }) && await run(() => unpublishDocument(d.id), "Pagina nu mai apare pe site.")) router.refresh(); }}><EyeOff size={17} /></button>}
        {d.published && d.visible && d.slug !== "404" && <a className="ad-icon-button" title="Vezi pe site" aria-label="Vezi pe site" href={url} target="_blank" rel="noreferrer"><ExternalLink size={17} /></a>}
        <button className="ad-icon-button" title="Dublează" aria-label="Dublează" disabled={busy} onClick={async () => { if (await run(() => duplicateDocument(d.id), "Am făcut o copie, ca ciornă.")) router.refresh(); }}><Copy size={17} /></button>
        <button className="ad-icon-button" title={d.locked ? "Site-ul are nevoie de această pagină" : "Șterge"} aria-label="Șterge" disabled={busy || d.locked} onClick={async () => { if (await ask({ title: `Ștergi „${d.title}”?`, text: "Se șterg și variantele mai vechi. Nu mai poate fi recuperată.", yes: "Șterge", danger: true }) && await run(() => deleteDocument(d.id), "Șters.")) router.refresh(); }}><Trash2 size={17} /></button>
      </span>
    </>;
  };
  return <>
    <div className="ad-list-top"><p>{page ? "Apasă pe o pagină ca să o editezi." : `Trage ${tour ? "tururile" : "articolele"} ca să schimbi ordinea în care apar pe site.`}</p><button className="ad-button ad-button-primary" onClick={() => setAdding(true)}><Plus size={16} />{words.add}</button></div>
    <div className="ad-card ad-docs">
      {!order.length && <p className="ad-empty">Nu ai încă nimic aici.</p>}
      {!page ? <Sortable id="documents" ids={order.map((d) => d.id)} onMove={(from, to) => { const next = arrayMove(order, from, to); setOrder(next); run(() => reorderDocuments(next.map((d) => d.id)), "Ordinea a fost salvată.").then((ok) => { if (!ok) setOrder(order); }); }}>
        {order.map((d) => <SortableRow key={d.id} id={d.id} className="ad-doc">{(handle) => row(d, handle)}</SortableRow>)}</Sortable>
        : order.map((d) => <div key={d.id} className="ad-doc">{row(d)}</div>)}
    </div>
    {adding && <Modal title={words.add} onClose={() => setAdding(false)} small={!tour}><form onSubmit={async (e) => { e.preventDefault(); const result = await run(() => createDocument(kind, name, template)); if (result) router.push(`/admin/editor/${result.id}`); }}>
      <label className="ad-field">{words.name}<input required maxLength={200} value={name} onChange={(e) => setName(e.target.value)} placeholder={words.example} /></label>
      {page && <fieldset className="ad-templates"><legend>De la ce pornești</legend>{templates.map(([key, title, text]) => <label key={key}><input type="radio" name="template" checked={template === key} onChange={() => setTemplate(key)} /><span><strong>{title}</strong><small>{text}</small></span></label>)}</fieldset>}
      {tour && rows.length > 0 && <fieldset className="ad-templates"><legend>De la ce tur pornești</legend><p>Primești o copie cu tot ce are: fotografii, traseu, preț, traduceri. Schimbi doar ce e diferit, iar originalul rămâne neatins.</p>
        <div className="ad-template-list">{rows.map((d) => <label key={d.id}><input type="radio" name="template" checked={template === d.id} onChange={() => setTemplate(d.id)} /><span className="ad-thumb">{d.image ? <Image src={d.image} alt="" fill sizes="80px" /> : <FileText size={20} />}</span><span><strong>{d.title}</strong><small>{d.detail}</small></span></label>)}
          <label><input type="radio" name="template" checked={template === ""} onChange={() => setTemplate("")} /><span className="ad-thumb"><Plus size={20} /></span><span><strong>Tur gol</strong><small>Doar secțiunile, fără conținut</small></span></label></div></fieldset>}
      <p>Nu apare pe site până nu apeși „Publică”.</p>
      <div className="ad-modal-actions"><button type="button" className="ad-button" onClick={() => setAdding(false)}>Renunță</button><button className="ad-button ad-button-primary" disabled={busy}>{busy ? "Se creează…" : "Creează și editează"}</button></div>
    </form></Modal>}
  </>;
}
