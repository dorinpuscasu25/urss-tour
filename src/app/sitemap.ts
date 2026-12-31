import type { MetadataRoute } from "next";
import { isNotNull } from "drizzle-orm";
import { siteUrl } from "@/lib/site-url";
import { localize } from "@/lib/types";
import { activeLocales, getSettings } from "@/server/content";
import { db } from "@/server/db";
import { documents } from "@/server/schema";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const active = activeLocales((await getSettings()).general);
  const docs = await db.select().from(documents).where(isNotNull(documents.published));
  return docs.filter((d) => d.slug !== "404" && !d.published!.seo.noindex && (d.kind === "page" || d.published!.info.visible)).map((d) => {
    const url = d.kind === "tour" ? `/travel/${d.slug}` : `/${d.slug}`;
    return { url: base + url, lastModified: d.publishedAt ?? undefined, alternates: { languages: Object.fromEntries(active.map((l) => [l, base + localize(url, l)])) } };
  });
}
