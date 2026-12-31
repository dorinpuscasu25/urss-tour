import { blockDef, infoFields, seoFields } from "@/blocks/definitions";
import { text, translatables, type Translatable } from "@/blocks/fields";
import type { DocContent } from "./types";

export function docTranslatables(kind: string, doc: DocContent): Translatable[] {
  return [
    ...translatables(infoFields(kind), doc.info, "info.", kind === "tour" ? "Datele turului" : kind === "article" ? "Articolul" : "Pagina"),
    ...doc.blocks.flatMap((b, i) => { const def = blockDef(b.type)!; return [...translatables(def.fields, b.props, `blocks.${i}.props.`, def.label), ...translatables([text("navLabel", "Text în meniul turului")], b.style, `blocks.${i}.style.`, def.label)]; }),
    ...translatables(seoFields, doc.seo, "seo.", "Google"),
  ];
}
export const missing = (items: Translatable[], locale: "en" | "ru") => items.filter((i) => !i.value[locale]?.replace(/<[^>]+>/g, "").trim()).length;
