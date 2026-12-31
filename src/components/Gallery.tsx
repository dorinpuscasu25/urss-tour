"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Carousel } from "./Carousel";

export function Gallery({ photos, texts }: { photos: { src: string; alt: string }[]; texts: Record<string, string> }) {
  const [open, setOpen] = useState<number | null>(null);
  const count = photos.length;
  useEffect(() => {
    if (open === null) return;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((open + 1) % count);
      if (e.key === "ArrowLeft") setOpen((open - 1 + count) % count);
    };
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", key); };
  }, [open, count]);
  return <>
    <Carousel label={texts.photos} texts={texts}>{photos.map((photo, i) => <button type="button" className="gallery-photo" key={i} onClick={() => setOpen(i)} aria-label={photo.alt || `${texts.photos} ${i + 1}`}>
      <Image src={photo.src} alt={photo.alt} fill sizes="(max-width:1240px) 100vw,1240px" /><span>{String(i + 1).padStart(2, "0")}</span></button>)}</Carousel>
    {open !== null && photos[open] && <div className="lightbox" role="dialog" aria-modal="true" aria-label={texts.photos}>
      <button className="lightbox-close" onClick={() => setOpen(null)} aria-label={texts.close}><X /></button>
      <button className="lightbox-prev" onClick={() => setOpen((open - 1 + count) % count)} aria-label={texts.previous}><ArrowLeft /></button>
      <div className="lightbox-image"><Image src={photos[open].src} alt={photos[open].alt} fill sizes="95vw" /></div>
      <button className="lightbox-next" onClick={() => setOpen((open + 1) % count)} aria-label={texts.next}><ArrowRight /></button>
      <span className="lightbox-count">{open + 1} / {count}</span>
    </div>}
  </>;
}
