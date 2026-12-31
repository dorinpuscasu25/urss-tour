"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Copy, Plus, Trash2 } from "lucide-react";
import { emptyProps, isTranslated, type Field } from "@/blocks/fields";
import { newId, tr, type L, type Locale, type Props } from "@/lib/types";
import { useFieldData } from "./fields-context";
import { LinkInput } from "./link-input";
import { ImageInput } from "./media";
import { RichEditor } from "./rich-editor";
import { Sortable, SortableRow, arrayMove } from "./sortable";

type Change = (value: Props, path: string) => void;
/** Formular construit din descrierea câmpurilor. `focus` deschide elementul pe care s-a dat click în pagină. */
export function FieldForm({ fields, value, onChange, locale, focus }: { fields: Field[]; value: Props; onChange: Change; locale: Locale; focus?: string }) {
  return <>{fields.filter((f) => !f.when || value[f.when[0]] === f.when[1]).map((f) =>
    <FieldInput key={f.name} field={f} value={value[f.name]} locale={locale} focus={focus?.split(".")[0] === f.name ? focus.split(".").slice(1).join(".") : undefined}
      onChange={(next, path) => onChange({ ...value, [f.name]: next }, path ? `${f.name}.${path}` : f.name)} />)}</>;
}

function AutoArea({ value, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const el = ref.current; if (el) { el.style.height = "auto"; el.style.height = `${el.scrollHeight + 2}px`; } }, [value]);
  return <textarea ref={ref} rows={1} value={value} {...props} />;
}

function FieldInput({ field: f, value, onChange, locale, focus }: { field: Field; value: unknown; onChange: (value: unknown, path?: string) => void; locale: Locale; focus?: string }) {
  const id = useId();
  const data = useFieldData();
  const translated = isTranslated(f);
  const l = (translated ? (value ?? {}) : {}) as L;
  const text = translated ? (l[locale] ?? "") : String(value ?? "");
  const setText = (next: string) => onChange(translated ? { ...l, ro: l.ro ?? "", [locale]: next } : next);
  const original = translated && locale !== "ro" && l.ro?.trim() ? l.ro : "";

  if (f.type === "toggle") return <label className="ad-toggle"><input type="checkbox" role="switch" checked={value === true} onChange={(e) => onChange(e.target.checked)} /><i /><span>{f.label}{f.help && <small>{f.help}</small>}</span></label>;
  if (f.type === "list") return <ListInput field={f} value={(value as Props[]) ?? []} onChange={onChange} locale={locale} focus={focus} />;

  const control = (() => {
    switch (f.type) {
      case "text": return <input id={id} value={text} placeholder={original || f.placeholder} onChange={(e) => setText(e.target.value)} />;
      case "area": return <AutoArea id={id} value={text} placeholder={original || f.placeholder} onChange={(e) => setText(e.target.value)} />;
      case "rich": return <RichEditor key={locale} label={f.label} value={text} onChange={setText} />;
      case "image": return <ImageInput value={text} onChange={onChange} />;
      case "link": return <LinkInput id={id} value={text} onChange={onChange} />;
      case "number": return <input id={id} type="number" min={0} step="any" inputMode="decimal" value={String(value ?? "")} onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} onBlur={(e) => { if (e.target.value === "") onChange(0); }} />;
      case "color": return <span className="ad-color"><input id={id} type="color" value={text || "#000000"} onChange={(e) => onChange(e.target.value)} /><code>{text}</code></span>;
      case "select": return f.options!.length <= 3
        ? <div className="ad-segment is-full" role="group" aria-label={f.label}>{f.options!.map((o) => <button type="button" key={o.value} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}</div>
        : <select id={id} value={text} onChange={(e) => onChange(e.target.value)}>{f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
      case "category": return <select id={id} value={text} onChange={(e) => onChange(e.target.value)}><option value="">Fără categorie</option>{data.categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>;
      case "tours": case "articles": {
        const chosen = (value as string[]) ?? [];
        const all = data[f.type];
        return <div className="ad-checks">{[...chosen.flatMap((t) => all.find((x) => x.id === t) ?? []), ...all.filter((t) => !chosen.includes(t.id))].map((t) =>
          <label key={t.id}><input type="checkbox" checked={chosen.includes(t.id)} onChange={(e) => onChange(e.target.checked ? [...chosen, t.id] : chosen.filter((x) => x !== t.id))} />{t.title}</label>)}</div>;
      }
    }
  })();
  return <div className="ad-field">
    <label htmlFor={["rich", "image", "tours", "articles"].includes(f.type) ? undefined : id}>{f.label}{translated && <b className={text.trim() || !l.ro?.trim() ? "" : "is-missing"} title={original && !text.trim() ? "Lipsește traducerea: pe site apare textul în română" : undefined}>{locale.toUpperCase()}</b>}</label>
    {control}
    {original && <p className="ad-original"><b>RO</b> {f.type === "rich" ? original.replace(/<[^>]+>/g, " ") : original}</p>}
    {f.help && <small>{f.help}</small>}
  </div>;
}

function ListInput({ field: f, value, onChange, locale, focus }: { field: Field; value: Props[]; onChange: (value: unknown, path?: string) => void; locale: Locale; focus?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const ids = value.map((item, i) => item.id ?? String(i));
  const focused = focus !== undefined && focus !== "" ? Number(focus.split(".")[0]) : null;
  const focusedId = focused === null ? null : ids[focused];
  useEffect(() => { if (focusedId) { setOpen(focusedId); requestAnimationFrame(() => root.current?.querySelector(".is-open")?.scrollIntoView({ block: "nearest" })); } }, [focus, focusedId]);
  // Elementele cu un singur câmp de text se editează direct în rând.
  const single = f.fields!.length === 1 && (f.fields![0].type === "text" || f.fields![0].type === "area") ? f.fields![0] : null;
  const add = (item: Props, at = value.length) => { onChange([...value.slice(0, at), item, ...value.slice(at)]); if (!single) setOpen(item.id); };
  const name = (item: Props, i: number) => tr(item[f.title!], locale).replace(/<[^>]+>/g, " ") || `${f.label} ${i + 1}`;
  return <div className="ad-field ad-list" ref={root}>
    <label>{f.label} <span>{value.length}</span></label>
    <Sortable id={`${f.name}-list`} ids={ids} onMove={(from, to) => onChange(arrayMove(value, from, to))}>
      {value.map((item, i) => <SortableRow key={ids[i]} id={ids[i]} className={`ad-list-item ${open === ids[i] ? "is-open" : ""}`}>{(handle) => {
        const update = (next: Props, path: string) => onChange(value.map((v, j) => (j === i ? next : v)), `${i}.${path}`);
        const remove = <button type="button" className="ad-icon-button" aria-label={`Șterge: ${name(item, i)}`} title="Șterge" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 size={16} /></button>;
        if (single) {
          const own = isTranslated(single) ? (item[single.name] ?? {}) as L : null;
          const text = own ? (own[locale] ?? "") : String(item[single.name] ?? "");
          return <div className="ad-list-row">{handle}<AutoArea aria-label={`${single.label} ${i + 1}`} value={text} placeholder={own?.ro || single.label} onChange={(e) => update({ ...item, [single.name]: own ? { ...own, ro: own.ro ?? "", [locale]: e.target.value } : e.target.value }, single.name)} />{remove}</div>;
        }
        return <><div className="ad-list-row">{handle}<button type="button" className="ad-list-name" aria-expanded={open === ids[i]} onClick={() => setOpen(open === ids[i] ? null : ids[i])}><span>{name(item, i)}</span><ChevronDown size={16} /></button>
          <button type="button" className="ad-icon-button" aria-label={`Dublează: ${name(item, i)}`} title="Dublează" onClick={() => add({ ...structuredClone(item), id: newId() }, i + 1)}><Copy size={16} /></button>{remove}</div>
          {open === ids[i] && <div className="ad-list-body"><FieldForm fields={f.fields!} value={item} locale={locale} onChange={update} focus={focused === i ? focus!.split(".").slice(1).join(".") : undefined} /></div>}</>;
      }}</SortableRow>)}
    </Sortable>
    <button type="button" className="ad-add" onClick={() => add({ id: newId(), ...emptyProps(f.fields!) })}><Plus size={16} />{f.add}</button>
  </div>;
}
