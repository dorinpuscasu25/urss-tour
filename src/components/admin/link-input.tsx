"use client";
import { useState } from "react";
import { useFieldData } from "./fields-context";

/** Acceptă ce scrie omul firesc: un număr, un email sau „site.md”. */
export function normalizeLink(input: string) {
  const value = input.trim();
  if (!value || /^(https?:|mailto:|tel:|\/|#)/i.test(value)) return value;
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(value)) return `mailto:${value}`;
  if (/^\+?[\d\s()-]{6,}$/.test(value)) return `tel:${value.replace(/[^\d+]/g, "")}`;
  return `https://${value}`;
}
export function LinkInput({ value, onChange, id }: { value: string; onChange: (url: string) => void; id?: string }) {
  const { links, anchors } = useFieldData();
  const known = !value || links.some((l) => l.url === value) || anchors.some((a) => a.url === value);
  const [custom, setCustom] = useState(false);
  const [text, setText] = useState<string | null>(null);
  const showCustom = custom || !known;
  const group = (kind: string, label: string) => { const items = links.filter((l) => l.kind === kind); return items.length > 0 && <optgroup label={label}>{items.map((l) => <option key={l.url} value={l.url}>{l.label}</option>)}</optgroup>; };
  return <div className="ad-link-input">
    <select id={id} value={showCustom ? "custom" : value} onChange={(e) => { if (e.target.value === "custom") { setCustom(true); onChange(""); } else { setCustom(false); onChange(e.target.value); } }}>
      <option value="">Fără link</option>{group("page", "Pagini")}{group("tour", "Tururi")}{group("article", "Articole")}
      {anchors.length > 0 && <optgroup label="Pe această pagină">{anchors.map((a) => <option key={a.url} value={a.url}>{a.label}</option>)}</optgroup>}
      <option value="custom">Alt link, telefon sau email…</option>
    </select>
    {showCustom && <input value={text ?? value.replace(/^(tel:|mailto:)/, "")} placeholder="site.md, +373… sau nume@email.md" aria-label="Linkul" onChange={(e) => setText(e.target.value)}
      onBlur={() => { if (text !== null) { onChange(normalizeLink(text)); setText(null); } }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} />}
  </div>;
}
