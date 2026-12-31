"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, GripVertical, Plus, Trash2 } from "lucide-react";
import { blockDef } from "@/blocks/definitions";
import type { CanvasEdit } from "@/blocks/editable";
import { BlockView, TourNav, type RenderContext } from "@/blocks/render";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { resolveArticle, resolveSite, resolveTour, themeVars } from "@/lib/site";
import { DRAG_ADD, DRAG_MOVE, type CanvasState, type FromCanvas, type ToCanvas } from "./canvas-protocol";

const send = (message: FromCanvas) => window.parent.postMessage(message, window.location.origin);

/** Pagina reală, randată cu aceleași componente ca site-ul public, plus uneltele de editare. */
export function Canvas() {
  const [state, setState] = useState<CanvasState | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const receive = (event: MessageEvent<ToCanvas>) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (event.data.type === "state") setState(event.data.state);
      if (event.data.type === "scroll") document.querySelector(`[data-block="${CSS.escape(event.data.id)}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    const edit = (event: Event) => send((event as CustomEvent<CanvasEdit>).detail);
    const key = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z") return;
      event.preventDefault();
      send({ type: "key", key: event.shiftKey ? "redo" : "undo" });
    };
    window.addEventListener("message", receive);
    window.addEventListener("rr-edit", edit);
    window.addEventListener("keydown", key, true);
    send({ type: "ready" });
    return () => { window.removeEventListener("message", receive); window.removeEventListener("rr-edit", edit); window.removeEventListener("keydown", key, true); };
  }, []);

  const ctx = useMemo<RenderContext | null>(() => state && ({
    kind: state.kind, locale: state.locale, info: state.doc.info, tours: state.tours.map((t) => resolveTour(t, state.locale)),
    articles: state.articles.map((a) => resolveArticle(a, state.locale)), slug: state.doc.slug,
    site: resolveSite(state.settings, state.locale), edit: { selected: state.selected },
  }), [state]);
  const site = ctx?.site;
  useEffect(() => { if (site) for (const [name, value] of Object.entries(themeVars(site.general))) document.documentElement.style.setProperty(name, value as string); }, [site]);
  if (!state || !ctx || !site) return <p className="ed-loading">Se încarcă pagina…</p>;

  const { blocks } = state.doc;
  const isOurs = (e: React.DragEvent) => e.dataTransfer.types.includes(DRAG_ADD) || e.dataTransfer.types.includes(DRAG_MOVE);
  const indexAt = (y: number) => {
    const boxes = [...root.current!.querySelectorAll("[data-block]")].map((el) => el.getBoundingClientRect());
    const index = boxes.findIndex((box) => y < box.top + box.height / 2);
    return index < 0 ? boxes.length : index;
  };
  const part = (name: "header" | "footer", label: string, children: React.ReactNode) =>
    <div className={`ed-site ed-site-${name}`} onClickCapture={(e) => { e.preventDefault(); e.stopPropagation(); send({ type: "site", part: name }); }}><span className="ed-site-label">{label}</span>{children}</div>;
  const adder = (index: number) => <div className={`ed-adder ${dropAt === index ? "is-drop" : ""}`}><button type="button" aria-label="Adaugă o secțiune aici" title="Adaugă o secțiune aici" onClick={() => send({ type: "insert", index })}><Plus size={18} /></button><span>Lasă aici</span></div>;

  return <div className="ed-canvas" ref={root}
    onDragOver={(e) => {
      if (!isOurs(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = e.dataTransfer.types.includes(DRAG_ADD) ? "copy" : "move";
      setDropAt(indexAt(e.clientY));
      const edge = 90, speed = e.clientY < edge ? -14 : e.clientY > window.innerHeight - edge ? 14 : 0;
      if (speed) window.scrollBy({ top: speed, behavior: "instant" });
    }}
    onDragLeave={(e) => { if (!e.relatedTarget) setDropAt(null); }}
    onDragEnd={() => setDropAt(null)}
    onDrop={(e) => {
      if (!isOurs(e)) return;
      e.preventDefault();
      setDropAt(null);
      send({ type: "drop", index: indexAt(e.clientY), add: e.dataTransfer.getData(DRAG_ADD) || undefined, move: e.dataTransfer.getData(DRAG_MOVE) || undefined });
    }}
    onSubmitCapture={(e) => { e.preventDefault(); e.stopPropagation(); }}>
    {part("header", "Meniul se schimbă din Setări", <Header header={site.header} texts={site.texts} locale={state.locale} active={["ro"]} />)}
    <main>
      <div className="ed-static" onClickCapture={(e) => { if ((e.target as Element).closest("a")) e.preventDefault(); }}><TourNav blocks={blocks} ctx={ctx} /></div>
      {adder(0)}
      {blocks.map((block, i) => {
        const def = blockDef(block.type)!;
        const selected = state.selected === block.id;
        const act = (action: "up" | "down" | "duplicate" | "delete" | "hide") => send({ type: "action", id: block.id, action });
        return <div key={block.id}>
          <div data-block={block.id} className={`ed-block ${selected ? "is-selected" : ""} ${block.hidden ? "is-hidden" : ""}`}
            onClickCapture={(e) => {
              const target = e.target as Element;
              if (target.closest(".ed-tools")) return;
              if (target.closest("a, summary, .gallery-photo, label, select, input, textarea, [type=submit]")) { e.preventDefault(); if (!target.closest(".ed-image")) e.stopPropagation(); }
              const path = target.closest("[data-path]")?.getAttribute("data-path") ?? undefined;
              send({ type: "select", id: block.id, path });
            }}>
            <div className="ed-tools" role="toolbar" aria-label={def.label}>
              <span className="ed-handle" draggable title="Trage ca să muți" onDragStart={(e) => { e.dataTransfer.setData(DRAG_MOVE, block.id); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setDragImage(e.currentTarget, 10, 10); }}><GripVertical size={16} />{def.label}</span>
              <button type="button" title="Mută mai sus" aria-label="Mută mai sus" disabled={i === 0} onClick={() => act("up")}><ArrowUp size={16} /></button>
              <button type="button" title="Mută mai jos" aria-label="Mută mai jos" disabled={i === blocks.length - 1} onClick={() => act("down")}><ArrowDown size={16} /></button>
              <button type="button" title="Dublează" aria-label="Dublează" onClick={() => act("duplicate")}><Copy size={16} /></button>
              <button type="button" title={block.hidden ? "Arată pe site" : "Ascunde de pe site"} aria-label={block.hidden ? "Arată pe site" : "Ascunde de pe site"} onClick={() => act("hide")}>{block.hidden ? <EyeOff size={16} /> : <Eye size={16} />}</button>
              <button type="button" title="Șterge" aria-label="Șterge" onClick={() => act("delete")}><Trash2 size={16} /></button>
            </div>
            {block.hidden && <span className="ed-hidden-label">Ascuns pe site</span>}
            <BlockView block={block} ctx={ctx} />
          </div>
          {adder(i + 1)}
        </div>;
      })}
      {!blocks.length && <button type="button" className="ed-empty" onClick={() => send({ type: "insert", index: 0 })}><Plus size={28} />Trage aici prima secțiune din stânga sau apasă ca să alegi una</button>}
    </main>
    {part("footer", "Subsolul se schimbă din Setări", <Footer site={site} locale={state.locale} />)}
  </div>;
}
