import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, UsersThree } from "@phosphor-icons/react/dist/ssr";
import type { TourView } from "@/lib/site";
import { localize, type Locale } from "@/lib/types";

export function TourCard({ tour, index = 0, texts, locale }: { tour: TourView; index?: number; texts: Record<string, string>; locale: Locale }) {
  const href = localize(`/travel/${tour.slug}`, locale);
  return (
    <article className="tour-card">
      <Link href={href} className="tour-image">
        {tour.image && <Image src={tour.image} alt={tour.title} fill sizes="(max-width: 768px) 100vw, 50vw" />}
        <span className="tour-number">{String(index + 1).padStart(2, "0")}</span>
        {tour.label && <span className="tour-label">{tour.label}</span>}
      </Link>
      <div className="tour-card-body">
        <div className="tour-meta">{tour.location && <span><MapPin /> {tour.location}</span>}{tour.duration && <span><Clock /> {tour.duration}</span>}{tour.group && <span><UsersThree /> {tour.group}</span>}</div>
        <h3><Link href={href}>{tour.title}</Link></h3>
        <p>{tour.summary}</p>
        <div className="tour-card-foot"><span>{texts.from} <strong>€{tour.price}</strong> {tour.priceUnit && <small>/ {tour.priceUnit}</small>}</span><Link className="button button-small" href={`${href}#rezervare`} aria-label={`${texts.reserve}: ${tour.title}`}>{texts.reserve} <ArrowUpRight /></Link></div>
      </div>
    </article>
  );
}
