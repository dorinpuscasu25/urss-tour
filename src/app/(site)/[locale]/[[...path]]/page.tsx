import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DocumentView } from "@/components/DocumentView";
import { locales, localize, tr, type Locale } from "@/lib/types";
import { activeLocales, getPublished, getSettings } from "@/server/content";

type Props = { params: Promise<{ locale: string; path?: string[] }> };

async function load(params: Props["params"]) {
  const { locale: input, path = [] } = await params;
  const locale = locales.find((l) => l === input);
  if (!locale) notFound();
  const kind = path[0] === "travel" ? "tour" as const : path[0] === "jurnal" && path.length > 1 ? "article" as const : "page" as const;
  const slug = kind === "page" ? (path[0] ?? "") : path[1];
  if (path.length > (kind === "page" ? 1 : 2) || slug === undefined || slug === "404") notFound();
  const active = activeLocales((await getSettings()).general);
  const url = `/${path.join("/")}`;
  if (!active.includes(locale)) redirect(url);
  const doc = await getPublished(kind, slug);
  if (!doc) notFound();
  return { doc, kind, locale, url, active };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { doc, kind, locale, url, active } = await load(params);
  const general = (await getSettings()).general;
  const seoTitle = tr(doc.seo.title, locale);
  const title = seoTitle || tr(doc.info.title, locale);
  const image = doc.seo.image || (kind === "page" ? "" : doc.info.image);
  const languages: Partial<Record<Locale, string>> = Object.fromEntries(active.map((l) => [l, localize(url, l)]));
  return {
    title: url === "/" ? { absolute: seoTitle || tr(general.title, locale) } : title,
    description: tr(doc.seo.description, locale) || (kind === "page" ? undefined : tr(doc.info.summary, locale)),
    alternates: { canonical: localize(url, locale), languages },
    ...(image && { openGraph: { images: [image] } }),
    ...(doc.seo.noindex && { robots: { index: false, follow: false } }),
  };
}
export default async function SitePage({ params }: Props) {
  const { doc, kind, locale } = await load(params);
  return <DocumentView doc={doc} kind={kind} locale={locale} />;
}
