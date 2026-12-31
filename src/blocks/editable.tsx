"use client";
import { useEffect, useRef } from "react";

export type CanvasEdit = { type: "text"; block: string; path: string; value: string } | { type: "image"; block: string; path: string };
export const emitEdit = (detail: CanvasEdit) => window.dispatchEvent(new CustomEvent<CanvasEdit>("rr-edit", { detail }));

/** Textul exact, cu rândurile lui. (`innerText` l-ar da cu MAJUSCULE acolo unde stilul le impune.) */
function read(node: Node): string {
  return [...node.childNodes].map((child, i) => {
    if (child.nodeName === "BR") return "\n";
    if (child.nodeType === Node.TEXT_NODE) return child.nodeValue ?? "";
    return (i > 0 && /^(DIV|P)$/.test(child.nodeName) ? "\n" : "") + read(child);
  }).join("");
}

/** Text scris direct pe pagină, în editor. Pe site-ul public nu se folosește. */
export function Editable({ block, path, value, placeholder, multiline }: { block: string; path: string; value: string; placeholder: string; multiline: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && read(el) !== value && document.activeElement !== el) el.textContent = value;
  }, [value]);
  return <span ref={ref} className="ed-text" contentEditable="plaintext-only" suppressContentEditableWarning role="textbox" aria-label="Text editabil"
    data-path={path} data-placeholder={placeholder} spellCheck={false}
    onInput={(e) => emitEdit({ type: "text", block, path, value: read(e.currentTarget).replace(/\n$/, "") })}
    onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape" || (e.key === "Enter" && !multiline)) { e.preventDefault(); e.currentTarget.blur(); } }} />;
}

export function EditableImage({ block, path, empty }: { block: string; path: string; empty: boolean }) {
  return <button type="button" className={empty ? "ed-image ed-image-empty" : "ed-image"} data-path={path}
    onClick={(e) => { e.preventDefault(); emitEdit({ type: "image", block, path }); }}>{empty ? "Alege o fotografie" : "Schimbă fotografia"}</button>;
}
