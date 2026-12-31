import type { TrackerIds } from "./trackers";
import { resolve, type Locale, type Props } from "./types";

/** Setările site-ului, deja traduse în limba paginii. */
export type SiteSettings = {
  header: { logo: string; mark: string; name: string; tagline: string; links: { id?: string; label: string; url: string }[]; button: string; url: string };
  footer: { newsletter: boolean; newsletterKicker: string; newsletterTitle: string; newsletterPlaceholder: string; newsletterSuccess: string; about: string;
    columns: { id?: string; title: string; links: { id?: string; label: string; url: string }[] }[]; bottom1: string; bottom2: string; bottom3: string };
  form: Record<string, string> & { guestOptions: { label: string }[]; languageOptions: { label: string }[] };
  texts: Record<string, string>;
  categories: { items: { id: string; label: string }[] };
  general: { title: string; suffix: string; description: string; image: string; en: boolean; ru: boolean; red: string; ink: string; paper: string; sand: string };
  marketing: TrackerIds;
  cookies: Record<string, string>;
  reviews: { items: { quote: string; text: string; author: string; location: string; experience: string }[] };
};
export type TourView = { id: string; slug: string; title: string; shortTitle: string; image: string; summary: string; price: number; priceUnit: string; duration: string; group: string; location: string; start: string; category: string; label: string };
export type ArticleView = { id: string; slug: string; title: string; tag: string; summary: string; image: string; alt: string };
/** Un tur sau un articol, cu textele în toate limbile. */
export type RawTour = { id: string; slug: string; info: Props };

export const resolveSite = (raw: Record<string, unknown>, locale: Locale): SiteSettings => resolve(raw, locale);
export const resolveTour = (tour: RawTour, locale: Locale): TourView => ({ ...resolve(tour.info, locale), id: tour.id, slug: tour.slug });

export const resolveArticle = (article: RawTour, locale: Locale): ArticleView => ({ ...resolve(article.info, locale), id: article.id, slug: article.slug });

export function themeVars(general: SiteSettings["general"]) {
  const vars: Record<string, string> = {};
  if (general.red) { vars["--red"] = general.red; vars["--red-dark"] = `color-mix(in srgb, ${general.red} 72%, black)`; }
  if (general.ink) vars["--ink"] = general.ink;
  if (general.paper) vars["--paper"] = general.paper;
  if (general.sand) vars["--paper-dark"] = general.sand;
  return vars as React.CSSProperties;
}
