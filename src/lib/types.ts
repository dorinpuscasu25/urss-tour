export const locales = ["ro", "en", "ru"] as const;
export type Locale = (typeof locales)[number];
export const localeNames: Record<Locale, string> = { ro: "Română", en: "English", ru: "Русский" };

/** Un text cu traduceri. Româna e limba de bază: ce lipsește se afișează în română. */
export type L = Partial<Record<Locale, string>>;

/** Felurile de documente. Toate se editează în același editor. */
export type Kind = "page" | "tour" | "article";
export const kindPrefix: Record<Kind, string> = { page: "/", tour: "/travel/", article: "/jurnal/" };
export const docUrl = (kind: Kind, slug: string) => `${kindPrefix[kind]}${slug}`;

export type BlockStyle = {
  background?: string;
  space?: string;
  anchor?: string;
  navLabel?: L;
  hideMobile?: boolean;
  hideDesktop?: boolean;
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Props = Record<string, any>;
export type Block = { id: string; type: string; props: Props; style: BlockStyle; hidden?: boolean };
export type DocContent = {
  slug: string;
  info: Props;
  seo: { title?: L; description?: L; image?: string; noindex?: boolean };
  blocks: Block[];
};

export const isL = (value: unknown): value is L =>
  !!value && typeof value === "object" && !Array.isArray(value) && "ro" in value;
export const tr = (value: unknown, locale: Locale): string => {
  if (typeof value === "string") return value;
  if (!isL(value)) return "";
  return value[locale]?.trim() ? value[locale]! : (value.ro ?? "");
};
/** Înlocuiește, în adâncime, fiecare text tradus cu varianta din limba cerută. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function resolve(value: unknown, locale: Locale): any {
  if (isL(value)) return tr(value, locale);
  if (Array.isArray(value)) return value.map((item) => resolve(item, locale));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v, locale)]));
  return value;
}
export const localize = (url: string, locale: Locale) =>
  locale === "ro" || !url.startsWith("/") || url.startsWith("//") ? url : `/${locale}${url === "/" ? "" : url}`;

export function getPath(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], source);
}
export function setPath<T>(source: T, path: string, value: unknown): T {
  const [key, ...rest] = path.split(".");
  const next = rest.length ? setPath((source as Record<string, unknown>)?.[key] ?? {}, rest.join("."), value) : value;
  if (Array.isArray(source)) return source.map((item, i) => (i === Number(key) ? next : item)) as T;
  return { ...source, [key]: next };
}
export const newId = () => Math.random().toString(36).slice(2, 10);
export const slugify = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
