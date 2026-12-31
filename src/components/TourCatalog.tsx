"use client";
import { useState } from "react";
import type { TourView } from "@/lib/site";
import type { Locale } from "@/lib/types";
import { TourCard } from "./TourCard";

export function TourCatalog({ tours, categories, texts, locale }: { tours: TourView[]; categories: { id: string; label: string }[]; texts: Record<string, string>; locale: Locale }) {
  const [filter, setFilter] = useState("");
  const used = categories.filter((c) => tours.some((t) => t.category === c.id));
  const shown = filter ? tours.filter((t) => t.category === filter) : tours;
  return <>
    <div className="filter-bar" role="group" aria-label={texts.tours}>{[{ id: "", label: texts.all }, ...used].map((item) =>
      <button type="button" key={item.id} aria-pressed={item.id === filter} className={item.id === filter ? "active" : ""} onClick={() => setFilter(item.id)}>{item.label} <span>({item.id ? tours.filter((t) => t.category === item.id).length : tours.length})</span></button>)}</div>
    <div className="tour-grid">{shown.map((tour) => <TourCard key={tour.id} tour={tour} index={tours.indexOf(tour)} texts={texts} locale={locale} />)}</div>
  </>;
}
