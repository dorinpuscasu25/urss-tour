import "server-only";
import { asc, eq } from "drizzle-orm";
import type { DocRow } from "@/components/admin/documents";
import type { FieldData } from "@/components/admin/fields-context";
import { docUrl, tr, type Kind, type L } from "@/lib/types";
import { getSettings } from "./content";
import { db } from "./db";
import { documents } from "./schema";

export async function documentRows(kind: Kind): Promise<DocRow[]> {
  const [rows, settings] = await Promise.all([db.select().from(documents).where(eq(documents.kind, kind)).orderBy(asc(documents.position), asc(documents.updatedAt)), getSettings()]);
  const categories = settings.categories.items as { id: string; label: L }[];
  return rows.map((d) => ({
    id: d.id, kind, slug: d.slug, locked: d.locked, published: !!d.published, dirty: d.dirty, title: tr(d.draft.info.title, "ro") || "Fără nume",
    visible: kind === "page" || d.draft.info.visible === true, image: kind === "page" ? "" : d.draft.info.image,
    detail: kind === "tour" ? [`€${d.draft.info.price}`, tr(d.draft.info.duration, "ro"), tr(categories.find((c) => c.id === d.draft.info.category)?.label, "ro")].filter(Boolean).join(" · ") : kind === "article" ? tr(d.draft.info.tag, "ro") : "",
  }));
}
/** Paginile, tururile, articolele și categoriile din care se alege în formulare. */
export async function fieldData(): Promise<Omit<FieldData, "anchors">> {
  const [rows, settings] = await Promise.all([db.select({ id: documents.id, kind: documents.kind, slug: documents.slug, draft: documents.draft }).from(documents).orderBy(asc(documents.position)), getSettings()]);
  return {
    links: rows.filter((d) => d.slug !== "404").map((d) => ({ kind: d.kind, url: docUrl(d.kind, d.slug), label: tr(d.draft.info.title, "ro") })),
    tours: rows.filter((d) => d.kind === "tour").map((d) => ({ id: d.id, title: tr(d.draft.info.title, "ro") })),
    articles: rows.filter((d) => d.kind === "article").map((d) => ({ id: d.id, title: tr(d.draft.info.title, "ro") })),
    categories: (settings.categories.items as { id: string; label: L }[]).map((c) => ({ id: c.id, label: tr(c.label, "ro") })),
  };
}
