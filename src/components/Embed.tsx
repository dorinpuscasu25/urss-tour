"use client";
import { useState } from "react";
import { useConsent } from "@/lib/consent";

/** Hartă sau video de pe alt site: se încarcă doar cu acord, pentru că pune cookie-uri proprii. */
export function Embed({ src, title, className = "", always, texts }: { src: string; title: string; className?: string; always?: boolean; texts: Record<string, string> }) {
  const consent = useConsent();
  const [once, setOnce] = useState(false);
  return <div className={`embed-frame ${className}`}>
    {always || once || consent?.external ? <iframe src={src} title={title} allow="fullscreen; picture-in-picture" allowFullScreen loading="lazy" />
      : <div className="embed-ask"><strong>{title}</strong><p>{texts.embedText} ({new URL(src).hostname})</p><button className="button" onClick={() => setOnce(true)}>{texts.embedButton}</button></div>}
  </div>;
}
