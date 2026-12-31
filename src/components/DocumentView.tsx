import { BlockView, TourNav, type RenderContext } from "@/blocks/render";
import { resolveSite, resolveTour } from "@/lib/site";
import type { DocContent, Locale } from "@/lib/types";
import { getSettings, getTours } from "@/server/content";

export async function DocumentView({ doc, kind, locale }: { doc: DocContent; kind: "page" | "tour"; locale: Locale }) {
  const [settings, tours] = await Promise.all([getSettings(), getTours()]);
  const ctx: RenderContext = { kind, locale, info: doc.info, tours: tours.map((t) => resolveTour(t, locale)), site: resolveSite(settings, locale) };
  return <><TourNav blocks={doc.blocks} ctx={ctx} />{doc.blocks.map((block) => <BlockView key={block.id} block={block} ctx={ctx} />)}</>;
}
