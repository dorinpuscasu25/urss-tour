"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ChevronLeft, Eye, EyeOff, History, Layers, Monitor, Plus, Redo2, Search, Settings2, Smartphone, Tablet, Trash2, Undo2 } from "lucide-react";
import { backgrounds, blockDef, blocks as definitions, createBlock, infoFields, searchText, seoFields, spaces, type BlockDef } from "@/blocks/definitions";
import { text } from "@/blocks/fields";
import type { RawTour } from "@/lib/site";
import { getPath, isL, docUrl, kindPrefix, newId, setPath, slugify, tr, type Block, type BlockStyle, type DocContent, type Kind, type Locale, type Props } from "@/lib/types";
import { getVersion, listVersions, publishDocument, saveDraft } from "@/server/admin-actions";
import { DRAG_ADD, type BlockAction, type CanvasState, type FromCanvas, type ToCanvas } from "./canvas-protocol";
import { FieldDataProvider, type FieldData } from "./fields-context";
import { FieldForm } from "./fields";
import { DefIcon } from "./icons";
import { MediaPicker } from "./media";
import { Sortable, SortableRow, arrayMove } from "./sortable";
import { LocaleTabs, Modal, useUi } from "./ui";
import { when } from "@/lib/when";

type Doc = { id: string; kind: Kind; slug: string; locked: boolean; rev: number; dirty: boolean; published: boolean; content: DocContent };
type SaveState = "saved" | "waiting" | "saving" | "error" | "conflict";
const devices = { desktop: { label: "Calculator", width: 1280, icon: Monitor }, tablet: { label: "Tabletă", width: 820, icon: Tablet }, mobile: { label: "Telefon", width: 390, icon: Smartphone } };
type Device = keyof typeof devices;
const navLabel = [text("navLabel", "Text în meniul turului", { help: "Cu text, secțiunea apare în meniul lipit de sus." })];

/** Istoricul pentru Undo/Redo. Literele scrise la rând în același câmp se adună într-un singur pas. */
function useHistory(initial: DocContent) {
  const [state, setState] = useState({ past: [] as DocContent[], now: initial, future: [] as DocContent[] });
  const last = useRef({ key: "", at: 0 });
  const change = useCallback((update: (doc: DocContent) => DocContent, key = "") => {
    const at = Date.now();
    const merge = key !== "" && key === last.current.key && at - last.current.at < 1200;
    last.current = { key, at };
    setState((s) => {
      const now = update(s.now);
      return now === s.now ? s : { past: merge && s.past.length ? s.past : [...s.past.slice(-99), s.now], now, future: [] };
    });
  }, []);
  const undo = useCallback(() => { last.current.key = ""; setState((s) => (s.past.length ? { past: s.past.slice(0, -1), now: s.past.at(-1)!, future: [s.now, ...s.future] } : s)); }, []);
  const redo = useCallback(() => { last.current.key = ""; setState((s) => (s.future.length ? { past: [...s.past, s.now], now: s.future[0], future: s.future.slice(1) } : s)); }, []);
  return { doc: state.now, change, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}

export function Editor({ initial, tours, articles, settings, data }: { initial: Doc; tours: RawTour[]; articles: RawTour[]; settings: Record<string, unknown>; data: Omit<FieldData, "anchors"> }) {
  const router = useRouter();
  const { toast, ask } = useUi();
  const { doc, change, undo, redo, canUndo, canRedo } = useHistory(initial.content);
  const [locale, setLocale] = useState<Locale>("ro");
  const [device, setDevice] = useState<Device>("desktop");
  const [selected, setSelected] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ path: string } | null>(null);
  const [tab, setTab] = useState<"add" | "structure" | "settings">("add");
  const [insertAt, setInsertAt] = useState<number | null>(null);
  const [picker, setPicker] = useState<{ block: string; path: string; current: string } | null>(null);
  const [history, setHistory] = useState(false);
  const [save, setSave] = useState<SaveState>("saved");
  const [dirty, setDirty] = useState(initial.dirty || !initial.published);
  const [published, setPublished] = useState(initial.published);
  const [slug, setSlug] = useState(initial.slug);
  const [publishing, setPublishing] = useState(false);

  /* ----- salvare automată ----- */
  const rev = useRef(initial.rev);
  const latest = useRef(doc);
  const stored = useRef(doc);
  const running = useRef<Promise<boolean> | null>(null);
  useLayoutEffect(() => { latest.current = doc; }, [doc]);
  const flush = useCallback((): Promise<boolean> => {
    if (running.current) return running.current.then((ok) => (ok && stored.current !== latest.current ? flush() : ok));
    if (stored.current === latest.current) return Promise.resolve(true);
    const content = latest.current;
    setSave("saving");
    running.current = saveDraft(initial.id, rev.current, content).then((result) => {
      if (result?.ok) { rev.current = result.rev; stored.current = content; setSave(latest.current === content ? "saved" : "waiting"); return true; }
      setSave(result?.conflict ? "conflict" : "error");
      if (result) toast(result.error, { bad: true });
      return false;
    }, () => { setSave("error"); return false; }).finally(() => { running.current = null; });
    return running.current;
  }, [initial.id, toast]);
  useEffect(() => {
    if (doc === stored.current) return;
    setDirty(true);
    setSave((s) => (s === "conflict" ? s : "waiting"));
    const timer = setTimeout(() => { if (rev.current) flush(); }, 1200);
    return () => clearTimeout(timer);
  }, [doc, flush]);
  useEffect(() => {
    if (save === "saved") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    const retry = save === "error" ? setInterval(flush, 8000) : undefined;
    return () => { window.removeEventListener("beforeunload", warn); clearInterval(retry); };
  }, [save, flush]);

  async function publish() {
    setPublishing(true);
    try {
      if (!(await flush())) return;
      const content = latest.current;
      const result = await publishDocument(initial.id, rev.current, content);
      if (!result) return;
      if (!result.ok) { toast(result.error, { bad: true }); if (result.conflict) setSave("conflict"); else setTab("settings"); return; }
      rev.current = result.rev;
      setSlug(result.slug!);
      setPublished(true);
      setDirty(latest.current !== content);
      toast("Pagina este publicată. Vizitatorii văd acum varianta nouă.");
    } catch { toast("Nu am putut publica. Verifică internetul și încearcă din nou.", { bad: true }); } finally { setPublishing(false); }
  }
  const leave = async (href: string) => { if (await flush() || await ask({ title: "Ultimele modificări nu s-au salvat", text: "Dacă ieși acum, le pierzi.", yes: "Ieși oricum", danger: true })) { stored.current = latest.current; router.push(href); } };

  /* ----- modificări ----- */
  const select = useCallback((id: string | null, path?: string) => { setSelected(id); setFocus(path ? { path } : null); }, []);
  const setBlock = useCallback((id: string, update: (block: Block) => Block, key?: string) =>
    change((d) => ({ ...d, blocks: d.blocks.map((b) => (b.id === id ? update(b) : b)) }), key), [change]);
  const frame = useRef<HTMLIFrameElement>(null);
  const post = useCallback((message: ToCanvas) => frame.current?.contentWindow?.postMessage(message, window.location.origin), []);
  const insert = useCallback((type: string, index?: number) => {
    const block = createBlock(type);
    change((d) => { const at = index ?? d.blocks.length; return { ...d, blocks: [...d.blocks.slice(0, at), block, ...d.blocks.slice(at)] }; });
    select(block.id);
    setInsertAt(null);
    setTimeout(() => post({ type: "scroll", id: block.id }), 120);
  }, [change, post, select]);
  const act = useCallback((id: string, action: BlockAction) => {
    if (action === "hide") return setBlock(id, (b) => ({ ...b, hidden: !b.hidden }));
    if (action === "delete") {
      change((d) => ({ ...d, blocks: d.blocks.filter((b) => b.id !== id) }));
      setSelected((s) => (s === id ? null : s));
      return toast("Secțiunea a fost ștearsă.", { action: { label: "Anulează", run: undo } });
    }
    const copy = newId();
    change((d) => {
      const i = d.blocks.findIndex((b) => b.id === id);
      if (action === "duplicate") return { ...d, blocks: d.blocks.toSpliced(i + 1, 0, { ...structuredClone(d.blocks[i]), id: copy, style: { ...d.blocks[i].style, anchor: "" } }) };
      const to = action === "up" ? i - 1 : i + 1;
      return to < 0 || to >= d.blocks.length ? d : { ...d, blocks: arrayMove(d.blocks, i, to) };
    });
    if (action === "duplicate") { select(copy); setTimeout(() => post({ type: "scroll", id: copy }), 120); }
    else setTimeout(() => post({ type: "scroll", id }), 120);
  }, [change, post, select, setBlock, toast, undo]);
  /** Scrie o valoare venită din pagină: în bloc sau în datele turului („@info”). */
  const write = useCallback((block: string, path: string, value: string, key?: string) => {
    const put = (props: Props) => { const old = getPath(props, path); return setPath(props, path, isL(old) ? { ...old, [locale]: value } : value); };
    if (block === "@info") change((d) => ({ ...d, info: put(d.info) }), key);
    else setBlock(block, (b) => ({ ...b, props: put(b.props) }), key);
  }, [change, locale, setBlock]);

  /* ----- legătura cu pagina din mijloc ----- */
  const canvas = useMemo<CanvasState>(() => { const live = (list: RawTour[]) => list.map((t) => (t.id === initial.id ? { ...t, info: doc.info } : t)); return { doc, kind: initial.kind, locale, selected, settings, tours: live(tours), articles: live(articles) }; }, [doc, locale, selected, settings, tours, articles, initial.kind, initial.id]);
  const canvasRef = useRef(canvas);
  useEffect(() => { canvasRef.current = canvas; post({ type: "state", state: canvas }); }, [canvas, post]);
  useEffect(() => {
    const receive = (event: MessageEvent<FromCanvas>) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const m = event.data;
      switch (m.type) {
        case "ready": return post({ type: "state", state: canvasRef.current });
        case "select": return select(m.id, m.path);
        case "text": return write(m.block, m.path, m.value, `${m.block}.${m.path}.${locale}`);
        case "image": { const source = m.block === "@info" ? latest.current.info : latest.current.blocks.find((b) => b.id === m.block)?.props; return setPicker({ block: m.block, path: m.path, current: String(getPath(source, m.path) ?? "") }); }
        case "action": return act(m.id, m.action);
        case "insert": setSelected(null); setTab("add"); return setInsertAt(m.index);
        case "drop":
          if (m.add && blockDef(m.add)) return insert(m.add, m.index);
          if (m.move) return change((d) => { const from = d.blocks.findIndex((b) => b.id === m.move); return from < 0 ? d : { ...d, blocks: arrayMove(d.blocks, from, m.index > from ? m.index - 1 : m.index) }; });
          return;
        case "site": return toast(m.part === "header" ? "Meniul e același pe toate paginile și se schimbă din Setări." : "Subsolul e același pe toate paginile și se schimbă din Setări.", { action: { label: "Deschide setările", run: () => leave(`/admin/settings/${m.part}`) } });
        case "key": return m.key === "undo" ? undo() : redo();
      }
    };
    const key = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if (e.key.toLowerCase() === "s") { e.preventDefault(); flush(); }
    };
    window.addEventListener("message", receive);
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("message", receive); window.removeEventListener("keydown", key); };
  });

  /* ----- mărimea paginii ----- */
  const stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 1000, height: 700 });
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  const width = device === "desktop" ? Math.max(devices.desktop.width, size.width) : devices[device].width;
  const scale = Math.min(1, size.width / width);

  const block = doc.blocks.find((b) => b.id === selected);
  const def = block && blockDef(block.type);
  const anchors = useMemo(() => doc.blocks.filter((b) => b.style.anchor).map((b) => ({ url: `#${b.style.anchor}`, label: searchText(blockDef(b.type)!.fields, b.props) || blockDef(b.type)!.label })), [doc.blocks]);
  const title = tr(doc.info.title, "ro");
  const url = docUrl(initial.kind, slug);
  const status = { saved: dirty ? "Ciornă salvată" : "Publicat", waiting: "Se salvează…", saving: "Se salvează…", error: "Nesalvat, reîncerc…", conflict: "Modificat de altcineva" }[save];

  return <FieldDataProvider value={{ ...data, anchors }}>
    <div className="admin-workspace ad-editor">
      <header className="ad-editor-bar">
        <div>
          <button className="ad-icon-button" aria-label="Înapoi" title="Înapoi" onClick={() => leave({ page: "/admin/pages", tour: "/admin/tours", article: "/admin/articles" }[initial.kind])}><ArrowLeft size={20} /></button>
          <div className="ad-editor-title"><strong>{title || "Fără nume"}</strong><small className={`is-${save === "saved" && !dirty ? "live" : save}`}>{status}</small></div>
        </div>
        <div>
          <div className="ad-segment" role="group" aria-label="Cum se vede pagina pe">{(Object.keys(devices) as Device[]).map((d) => { const { icon: Icon, label } = devices[d]; return <button key={d} aria-pressed={d === device} title={label} aria-label={label} onClick={() => setDevice(d)}><Icon size={18} /></button>; })}</div>
          <LocaleTabs value={locale} onChange={setLocale} />
        </div>
        <div>
          <button className="ad-icon-button" title="Anulează (Ctrl+Z)" aria-label="Anulează" disabled={!canUndo} onClick={undo}><Undo2 size={19} /></button>
          <button className="ad-icon-button" title="Refă (Ctrl+Shift+Z)" aria-label="Refă" disabled={!canRedo} onClick={redo}><Redo2 size={19} /></button>
          <button className="ad-icon-button" title="Variante mai vechi" aria-label="Variante mai vechi" onClick={() => setHistory(true)}><History size={19} /></button>
          {published && slug !== "404" && <a className="ad-button" href={url} target="_blank" rel="noreferrer">Vezi pe site<ArrowUpRight size={16} /></a>}
          <button className="ad-button ad-button-primary" disabled={publishing || save === "conflict" || (save === "saved" && !dirty)} onClick={publish}>{publishing ? "Se publică…" : "Publică"}</button>
        </div>
      </header>

      <aside className="ad-panel">
        {block && def ? <BlockPanel key={block.id} block={block} def={def} doc={doc} kind={initial.kind} locale={locale} focus={focus} onBack={() => select(null)}
          onProps={(props, path) => setBlock(block.id, (b) => ({ ...b, props }), `${block.id}.${path}`)} onStyle={(style, path) => setBlock(block.id, (b) => ({ ...b, style }), `${block.id}.style.${path}`)}
          onInfo={(info, path) => change((d) => ({ ...d, info }), `@info.${path}`)} onDelete={() => act(block.id, "delete")} />
          : <>
            <nav className="ad-panel-tabs">{([["add", "Adaugă", Plus], ["structure", "Structură", Layers], ["settings", "Setări", Settings2]] as const).map(([key, label, Icon]) => <button key={key} aria-pressed={tab === key} onClick={() => setTab(key)}><Icon size={18} />{label}</button>)}</nav>
            <div className="ad-panel-body">
              {tab === "add" && <Palette kind={initial.kind} insertAt={insertAt} cancel={() => setInsertAt(null)} onAdd={(type) => insert(type, insertAt ?? undefined)} />}
              {tab === "structure" && <Structure blocks={doc.blocks} onMove={(from, to) => change((d) => ({ ...d, blocks: arrayMove(d.blocks, from, to) }))} onOpen={(id) => { select(id); post({ type: "scroll", id }); }} onHide={(id) => act(id, "hide")} />}
              {tab === "settings" && <PageSettings doc={doc} initial={initial} locale={locale} change={change} />}
            </div>
          </>}
      </aside>

      <div className="ad-stage" ref={stage}><iframe ref={frame} src="/admin/canvas" title="Pagina ta" style={{ width, height: size.height / scale, transform: `scale(${scale})`, marginLeft: device === "desktop" ? 0 : Math.max(0, (size.width - width * scale) / 2) }} className={device === "desktop" ? "" : "is-device"} /></div>
      {picker && <MediaPicker current={picker.current} onPick={(value) => write(picker.block, picker.path, value)} onClose={() => setPicker(null)} />}
      {history && <Versions id={initial.id} onClose={() => setHistory(false)} onRestore={(content) => { change((d) => ({ ...content, slug: d.slug })); select(null); setHistory(false); toast("Varianta veche este în editor. Apasă „Publică” ca să apară pe site.", { action: { label: "Anulează", run: undo } }); }} />}
    </div>
  </FieldDataProvider>;
}

function Palette({ kind, insertAt, cancel, onAdd }: { kind: Kind; insertAt: number | null; cancel: () => void; onAdd: (type: string) => void }) {
  const [query, setQuery] = useState("");
  const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const shown = definitions.filter((d) => (!d.only || d.only === kind) && plain(`${d.label} ${d.description}`).includes(plain(query)));
  return <>
    {insertAt !== null ? <p className="ad-note">Alege secțiunea care apare în locul ales. <button onClick={cancel}>Renunță</button></p> : <p className="ad-note">Trage o secțiune pe pagină sau apasă pe ea ca să apară la final.</p>}
    <label className="ad-search"><Search size={17} /><input type="search" placeholder="Caută o secțiune…" aria-label="Caută o secțiune" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
    {(["De bază", "Secțiuni", "Tururi și rezervări"] as const).map((group) => { const items = shown.filter((d) => d.group === group); return items.length > 0 && <section key={group} className="ad-palette"><h3>{group}</h3><div>{items.map((d) =>
      <button key={d.type} draggable title={d.description} onDragStart={(e) => { e.dataTransfer.setData(DRAG_ADD, d.type); e.dataTransfer.effectAllowed = "copy"; }} onClick={() => onAdd(d.type)}><DefIcon name={d.icon} size={24} /><span>{d.label}</span></button>)}</div></section>; })}
    {!shown.length && <p className="ad-empty">Nicio secțiune cu acest nume.</p>}
  </>;
}

function Structure({ blocks, onMove, onOpen, onHide }: { blocks: Block[]; onMove: (from: number, to: number) => void; onOpen: (id: string) => void; onHide: (id: string) => void }) {
  if (!blocks.length) return <p className="ad-empty">Pagina nu are încă secțiuni.</p>;
  return <><p className="ad-note">Trage de puncte ca să schimbi ordinea.</p><Sortable id="structure" ids={blocks.map((b) => b.id)} onMove={onMove}>{blocks.map((b) => { const def = blockDef(b.type)!; return <SortableRow key={b.id} id={b.id} className={`ad-structure ${b.hidden ? "is-off" : ""}`}>{(handle) => <>{handle}
    <button className="ad-structure-name" onClick={() => onOpen(b.id)}><DefIcon name={def.icon} size={18} /><span><strong>{def.label}</strong><small>{searchText(def.fields, b.props)}</small></span></button>
    <button className="ad-icon-button" aria-label={b.hidden ? "Arată" : "Ascunde"} title={b.hidden ? "Arată pe site" : "Ascunde de pe site"} onClick={() => onHide(b.id)}>{b.hidden ? <EyeOff size={16} /> : <Eye size={16} />}</button></>}</SortableRow>; })}</Sortable></>;
}

function BlockPanel({ block, def, doc, kind, locale, focus, onBack, onProps, onStyle, onInfo, onDelete }: {
  block: Block; def: BlockDef; doc: DocContent; kind: Kind; locale: Locale; focus: { path: string } | null; onBack: () => void; onDelete: () => void;
  onProps: (props: Props, path: string) => void; onStyle: (style: BlockStyle, path: string) => void; onInfo: (info: Props, path: string) => void;
}) {
  const [tab, setTab] = useState<"content" | "look">("content");
  const { style } = block;
  const photo = ["hero", "tourHero"].includes(block.type);
  useEffect(() => { if (focus) setTab("content"); }, [focus]);
  return <>
    <div className="ad-panel-head"><button className="ad-icon-button" aria-label="Înapoi la secțiuni" onClick={onBack}><ChevronLeft size={20} /></button><DefIcon name={def.icon} /><strong>{def.label}</strong><button className="ad-icon-button" aria-label="Șterge secțiunea" title="Șterge secțiunea" onClick={onDelete}><Trash2 size={17} /></button></div>
    <nav className="ad-panel-tabs"><button aria-pressed={tab === "content"} onClick={() => setTab("content")}>Conținut</button><button aria-pressed={tab === "look"} onClick={() => setTab("look")}>Aspect</button></nav>
    <div className="ad-panel-body">
      {tab === "content" ? <>
        {block.type === "reviews" && <p className="ad-note">Recenziile sunt aceleași peste tot. <Link href="/admin/reviews" target="_blank">Editează recenziile</Link></p>}
        {block.type === "tours" && <p className="ad-note">Textele și pozele de pe carduri vin din tururi. <Link href="/admin/tours" target="_blank">Deschide tururile</Link></p>}
        {block.type === "journal" && <p className="ad-note">Cardurile vin din articolele tale. <Link href="/admin/articles" target="_blank">Deschide articolele</Link></p>}
        {["booking", "contact"].includes(block.type) && <p className="ad-note">Câmpurile formularului sunt aceleași peste tot. <Link href="/admin/settings/form" target="_blank">Editează formularul</Link></p>}
        <FieldForm fields={def.fields} value={block.props} locale={locale} focus={focus?.path} onChange={onProps} />
        {["tourHero", "articleHero"].includes(block.type) && <>{def.fields.length > 0 && <hr />}<FieldForm fields={infoFields(kind)} value={doc.info} locale={locale} onChange={onInfo} /></>}
      </> : <>
        {photo ? <p className="ad-note">Această secțiune are fotografia pe fundal.</p> : <>
          <div className="ad-field"><label>Fundal</label><div className="ad-swatches">{backgrounds.map((b) => <button key={b.value} aria-pressed={(style.background ?? "") === b.value} onClick={() => onStyle({ ...style, background: b.value }, "background")}><i style={{ background: b.color }} />{b.label}</button>)}</div></div>
          <div className="ad-field"><label>Spațiu sus și jos</label><div className="ad-segment is-full">{spaces.map((s) => <button key={s.value} aria-pressed={(style.space ?? "") === s.value} onClick={() => onStyle({ ...style, space: s.value }, "space")}>{s.label}</button>)}</div></div></>}
        {([["hideMobile", "Ascunde pe telefon și tabletă"], ["hideDesktop", "Ascunde pe calculator"]] as const).map(([key, label]) => <label key={key} className="ad-toggle"><input type="checkbox" role="switch" checked={!!style[key]} onChange={(e) => onStyle({ ...style, [key]: e.target.checked }, key)} /><i /><span>{label}</span></label>)}
        <div className="ad-field"><label htmlFor="anchor">Nume pentru linkuri</label><input id="anchor" key={style.anchor} defaultValue={style.anchor} placeholder="de ex. rezervare" onBlur={(e) => { const anchor = slugify(e.target.value); if (anchor !== (style.anchor ?? "")) onStyle({ ...style, anchor }, "anchor"); }} /><small>Cu un nume, butoanele de pe pagină pot duce direct aici.</small></div>
        {kind === "tour" && style.anchor && <FieldForm fields={navLabel} value={{ navLabel: style.navLabel ?? { ro: "" } }} locale={locale} onChange={(v) => onStyle({ ...style, navLabel: v.navLabel }, "navLabel")} />}
      </>}
    </div>
  </>;
}

function PageSettings({ doc, initial, locale, change }: { doc: DocContent; initial: Doc; locale: Locale; change: (update: (doc: DocContent) => DocContent, key?: string) => void }) {
  const prefix = kindPrefix[initial.kind];
  const seoTitle = tr(doc.seo.title, locale) || tr(doc.info.title, locale);
  return <>
    <FieldForm fields={infoFields(initial.kind)} value={doc.info} locale={locale} onChange={(info, path) => change((d) => ({ ...d, info }), `@info.${path}`)} />
    {initial.locked ? <div className="ad-field"><label>Adresa paginii</label><p className="ad-original">{initial.slug === "404" ? "Apare când cineva intră pe o pagină care nu există." : `${prefix}${initial.slug}`} Adresa acestei pagini este fixă.</p></div>
      : <div className="ad-field"><label htmlFor="slug">Adresa paginii</label><div className="ad-prefix"><span>{prefix}</span><input id="slug" key={doc.slug} defaultValue={doc.slug} onBlur={(e) => { const slug = slugify(e.target.value); if (slug !== doc.slug) change((d) => ({ ...d, slug })); }} /></div><small>Dacă o schimbi, linkurile trimise deja nu mai merg.</small></div>}
    <hr /><h3>Google și rețele sociale</h3>
    <div className="ad-google" aria-label="Cum apare în Google"><small>ussrtours.com{prefix}{doc.slug}</small><strong>{seoTitle}</strong><p>{tr(doc.seo.description, locale) || tr(doc.info.summary, locale) || "Aici apare descrierea paginii."}</p></div>
    <FieldForm fields={seoFields} value={doc.seo} locale={locale} onChange={(seo, path) => change((d) => ({ ...d, seo }), `@seo.${path}`)} />
  </>;
}

function Versions({ id, onClose, onRestore }: { id: string; onClose: () => void; onRestore: (content: DocContent) => void }) {
  const [items, setItems] = useState<Awaited<ReturnType<typeof listVersions>> | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { listVersions(id).then(setItems, () => setFailed(true)); }, [id]);
  return <Modal title="Variante mai vechi" onClose={onClose} small>
    <p>De fiecare dată când publici, păstrăm o copie. Poți reveni oricând la una dintre ultimele 30.</p>
    {failed ? <p className="ad-empty">Nu am putut încărca variantele.</p> : !items ? <p className="ad-empty">Se încarcă…</p> : !items.length ? <p className="ad-empty">Prima variantă apare după ce publici.</p>
      : <ul className="ad-versions">{items.map((v, i) => <li key={v.id}><div><strong>{when(v.createdAt)}</strong><small>{v.author}{i === 0 && " · acum pe site"}</small></div><button className="ad-button ad-button-small" onClick={async () => { const content = await getVersion(v.id).catch(() => null); if (content) onRestore(content); else setFailed(true); }}>Revino la ea</button></li>)}</ul>}
  </Modal>;
}
