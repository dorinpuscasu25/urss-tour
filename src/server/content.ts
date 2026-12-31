import "server-only";
import { cache } from "react";
import { and, asc, eq, isNotNull } from "drizzle-orm";
import { allGroups } from "@/lib/settings-defs";
import type { RawTour, SiteSettings } from "@/lib/site";
import { locales, type DocContent, type Kind, type Locale } from "@/lib/types";
import { cleanProps } from "./clean";
import { db } from "./db";
import { documents, settings } from "./schema";

/** Toate setările, cu toate câmpurile prezente chiar dacă în baza de date lipsesc. */
export const getSettings = cache(async () => {
  const rows = await db.select().from(settings);
  return Object.fromEntries(allGroups.map((g) => [g.key, cleanProps(g.fields, rows.find((r) => r.key === g.key)?.value ?? {})]));
});
export const activeLocales = (general: Pick<SiteSettings["general"], "en" | "ru"> | Record<string, unknown>): Locale[] =>
  locales.filter((l) => l === "ro" || (general as Record<string, unknown>)[l] === true);

const visible = async (kind: "tour" | "article"): Promise<RawTour[]> => {
  const rows = await db.select({ id: documents.id, slug: documents.slug, content: documents.published }).from(documents)
    .where(and(eq(documents.kind, kind), isNotNull(documents.published))).orderBy(asc(documents.position), asc(documents.updatedAt));
  return rows.filter((r) => r.content!.info.visible).map((r) => ({ id: r.id, slug: r.slug, info: r.content!.info }));
};
export const getTours = cache(() => visible("tour"));
export const getArticles = cache(() => visible("article"));
export const getPublished = cache(async (kind: Kind, slug: string): Promise<DocContent | null> => {
  const [row] = await db.select({ content: documents.published }).from(documents).where(and(eq(documents.kind, kind), eq(documents.slug, slug)));
  return row?.content && (kind === "page" || row.content.info.visible) ? row.content : null;
});
