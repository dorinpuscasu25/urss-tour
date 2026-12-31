import Image from "next/image";
import Link from "next/link";
import type { ArticleView } from "@/lib/site";
import { docUrl, localize, type Locale } from "@/lib/types";

export function ArticleCard({ article, locale }: { article: ArticleView; locale: Locale }) {
  return <Link href={localize(docUrl("article", article.slug), locale)} className="journal-card">
    <div className="journal-img">{article.image && <Image src={article.image} alt={article.alt} fill sizes="(max-width:900px) 100vw,45vw" />}</div>
    <small>{article.tag}</small><h3>{article.title}</h3><p>{article.summary}</p>
  </Link>;
}
