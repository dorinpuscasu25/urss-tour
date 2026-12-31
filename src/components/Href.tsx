import type { ReactNode } from "react";
import Link from "next/link";
import { localize, type Locale } from "@/lib/types";

/** Link intern (în limba paginii), extern (în filă nouă) sau de contact. */
export function Href({ url, ctx, className, children, label }: { url: string; ctx: { locale: Locale }; className?: string; children: ReactNode; label?: string }) {
  if (!url) return <span className={className}>{children}</span>;
  if (/^https?:/.test(url)) return <a href={url} className={className} aria-label={label} target="_blank" rel="noreferrer">{children}</a>;
  if (!url.startsWith("/")) return <a href={url} className={className} aria-label={label}>{children}</a>;
  return <Link href={localize(url, ctx.locale)} className={className} aria-label={label}>{children}</Link>;
}
