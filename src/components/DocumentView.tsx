import { BlockView, TourNav, type RenderContext } from "@/blocks/render";
import { resolveArticle, resolveSite, resolveTour } from "@/lib/site";
import type { DocContent, Kind, Locale } from "@/lib/types";
import { getArticles, getSettings, getTours } from "@/server/content";

export async function DocumentView({ doc, kind, locale }: { doc: DocContent; kind: Kind; locale: Locale }) {
  const [settings, tours, articles] = await Promise.all([getSettings(), getTours(), getArticles()]);
  const ctx: RenderContext = { kind, locale, info: doc.info, tours: tours.map((t) => resolveTour(t, locale)), articles: articles.map((a) => resolveArticle(a, locale)), slug: doc.slug, site: resolveSite(settings, locale) };
  return <><TourNav blocks={doc.blocks} ctx={ctx} />{doc.blocks.map((block) => <BlockView key={block.id} block={block} ctx={ctx} />)}</>;
}
