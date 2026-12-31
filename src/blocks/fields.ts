import type { L, Props } from "@/lib/types";

/** Descrierea unui câmp. Din ea se generează formularul, traducerile și curățarea datelor. */
export type Field = {
  name: string;
  label: string;
  type: "text" | "area" | "rich" | "image" | "link" | "toggle" | "select" | "number" | "color" | "list" | "tours" | "articles" | "category";
  help?: string;
  placeholder?: string;
  /** Text fără traducere (nume, telefon, adresă de email). */
  plain?: boolean;
  /** Păstrează doar codul care se potrivește, chiar dacă cineva lipește tot scriptul. */
  pattern?: string;
  options?: { value: string; label: string }[];
  fields?: Field[];
  /** Câmpul folosit ca titlu pentru fiecare element din listă. */
  title?: string;
  add?: string;
  /** Afișează câmpul doar când altul are valoarea dată. */
  when?: [string, string];
};
export const isText = (f: Field) => ["text", "area", "rich"].includes(f.type);
export const isTranslated = (f: Field) => isText(f) && !f.plain;

export const text = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "text", ...extra });
export const area = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "area", ...extra });
export const rich = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "rich", ...extra });
export const image = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "image", ...extra });
export const link = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "link", ...extra });
export const toggle = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "toggle", ...extra });
export const select = (name: string, label: string, options: Record<string, string>, extra: Partial<Field> = {}): Field =>
  ({ name, label, type: "select", options: Object.entries(options).map(([value, l]) => ({ value, label: l })), ...extra });
export const list = (name: string, label: string, title: string, fields: Field[], extra: Partial<Field> = {}): Field =>
  ({ name, label, type: "list", title, fields, add: "Adaugă", ...extra });

/** Valori goale, dar complete, pentru un set de câmpuri. */
export function emptyProps(fields: Field[]): Props {
  return Object.fromEntries(fields.map((f) => [f.name,
    f.type === "list" || f.type === "tours" || f.type === "articles" ? [] : f.type === "toggle" ? false : f.type === "number" ? 0
      : f.type === "select" ? f.options![0].value : isTranslated(f) ? { ro: "" } : ""]));
}

export type Translatable = { path: string; label: string; rich: boolean; long: boolean; value: L };
/** Toate textele traductibile, cu calea până la ele. */
export function translatables(fields: Field[], props: Props, prefix = "", trail = ""): Translatable[] {
  return fields.flatMap((f): Translatable[] => {
    const value = props?.[f.name];
    const path = prefix + f.name;
    const label = trail ? `${trail} › ${f.label}` : f.label;
    if (f.type === "list") return ((value as Props[]) ?? []).flatMap((item, i) => translatables(f.fields!, item, `${path}.${i}.`, `${label} ${i + 1}`));
    if (!isTranslated(f)) return [];
    const l = (value ?? {}) as L;
    return l.ro?.trim() ? [{ path, label, rich: f.type === "rich", long: f.type !== "text", value: l }] : [];
  });
}
