import sanitizeHtml from "sanitize-html";
import { blockDef, backgrounds, infoFields, seoFields, spaces } from "../blocks/definitions";
import { isTranslated, type Field } from "../blocks/fields";
import { locales, newId, slugify, type Block, type DocContent, type L, type Props } from "../lib/types";

const str = (value: unknown, max = 20_000) => (typeof value === "string" ? value.slice(0, max) : "");
export function cleanUrl(value: unknown) {
  const url = str(value, 2000).trim();
  if (/^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(url)) return url;
  if (/^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(url)) return `https://${url}`;
  return "";
}
export const cleanImage = (value: unknown) => {
  const url = str(value, 1000);
  return /^\/media\/[\w-]+$/.test(url) || /^https:\/\/images\.unsplash\.com\//.test(url) ? url : "";
};
export const cleanRich = (value: unknown) => sanitizeHtml(str(value, 100_000), {
  allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "a", "ul", "ol", "li", "h2", "h3", "blockquote", "hr"],
  allowedAttributes: { a: ["href", "target", "rel"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
});

function cleanValue(field: Field, value: unknown): unknown {
  switch (field.type) {
    case "text": case "area": case "rich": {
      const one = (v: unknown) => (field.type === "rich" ? cleanRich(v) : str(v));
      if (field.pattern) return str(value).match(new RegExp(field.pattern))?.[0] ?? "";
      if (!isTranslated(field)) return one(value);
      const source = (value && typeof value === "object" ? value : {}) as L;
      const out: L = { ro: one(source.ro) };
      for (const locale of locales) if (locale !== "ro" && source[locale]) out[locale] = one(source[locale]);
      return out;
    }
    case "image": return cleanImage(value);
    case "link": return cleanUrl(value);
    case "toggle": return value === true;
    case "number": return Math.max(0, Number(value) || 0);
    case "color": return /^#[0-9a-f]{6}$/i.test(str(value)) ? value : "";
    case "select": return field.options!.some((o) => o.value === value) ? value : field.options![0].value;
    case "tours": case "articles": return Array.isArray(value) ? value.filter((v) => typeof v === "string").slice(0, 100) : [];
    case "category": return str(value, 60);
    case "list": return Array.isArray(value) ? value.slice(0, 200).map((item) => ({ id: str(item?.id, 40) || newId(), ...cleanProps(field.fields!, item ?? {}) })) : [];
  }
}
/** Păstrează doar câmpurile cunoscute, în forma așteptată de site. */
export const cleanProps = (fields: Field[], props: Props): Props =>
  Object.fromEntries(fields.map((f) => [f.name, cleanValue(f, props?.[f.name])]));

export function cleanDoc(kind: string, input: DocContent): DocContent {
  const blocks = (Array.isArray(input?.blocks) ? input.blocks : []).slice(0, 200).flatMap((block): Block[] => {
    const def = blockDef(block?.type);
    if (!def) return [];
    const style = block.style ?? {};
    const pick = (options: { value: string }[], value?: string) => (options.some((o) => o.value === value) ? value : "");
    return [{
      id: str(block.id, 40) || newId(), type: def.type, props: cleanProps(def.fields, block.props), hidden: block.hidden === true,
      style: {
        background: pick(backgrounds, style.background), space: pick(spaces, style.space), anchor: slugify(str(style.anchor)),
        navLabel: cleanValue({ name: "", label: "", type: "text" }, style.navLabel) as L,
        hideMobile: style.hideMobile === true, hideDesktop: style.hideDesktop === true,
      },
    }];
  });
  return { slug: slugify(str(input.slug)), info: cleanProps(infoFields(kind), input.info), seo: cleanProps(seoFields, input.seo ?? {}), blocks };
}
