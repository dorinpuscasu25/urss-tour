"use client";
import { useEffect, useRef, useState } from "react";
import { categories, onOpenCookieSettings, saveConsent, useConsent, type Category } from "@/lib/consent";
import type { SiteSettings } from "@/lib/site";
import { activeTrackers, clearTrackerCookies, loadTrackers, trackerInfo } from "@/lib/trackers";
import type { Locale } from "@/lib/types";
import { Href } from "./Href";

export function CookieConsent({ site, locale }: { site: SiteSettings; locale: Locale }) {
  const { cookies: t, marketing: ids } = site;
  const consent = useConsent();
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [choice, setChoice] = useState<Record<Category, boolean>>({ analytics: false, marketing: false, external: false });
  const panel = useRef<HTMLDivElement>(null);
  const trackers = activeTrackers(ids);
  const asked = trackers.map((x) => x.key);
  const outdated = !!consent && asked.some((key) => !consent.asked.includes(key));
  const answered = !!consent && !outdated;

  useEffect(() => { if (consent && !outdated) loadTrackers(ids, consent); }, [consent, outdated, ids]);
  useEffect(() => onOpenCookieSettings(() => {
    setOpen(true);
    setDetails(true);
    requestAnimationFrame(() => panel.current?.focus());
  }), []);
  useEffect(() => { if (consent) setChoice({ analytics: consent.analytics, marketing: consent.marketing, external: consent.external }); }, [consent]);

  if (consent === undefined || (answered && !open)) return null;

  const save = (next: Record<Category, boolean>) => {
    const withdrawn = !!consent && (["analytics", "marketing"] as const).some((c) => consent[c] && !next[c]);
    saveConsent({ ...next, asked });
    setOpen(false);
    setDetails(false);
    // Un script deja pornit nu se poate opri; pagina reîncărcată nu îl mai pornește.
    if (withdrawn) { clearTrackerCookies(); location.reload(); }
  };
  const all = (value: boolean) => ({ analytics: value, marketing: value, external: value });
  const names = (c: Category) => trackerInfo.filter((x) => asked.includes(x.key) && x.needs.some((n) => n === c)).map((x) => x.name).join(", ");

  return <div className="cookie-panel" role="dialog" aria-label={t.title} tabIndex={-1} ref={panel}>
    <h2>{t.title}</h2>
    <p>{t.text} {t.policy && <Href url={t.policyUrl} ctx={{ locale }}>{t.policy}</Href>}</p>
    {details && <div className="cookie-options">
      <label><input type="checkbox" checked disabled /><span><strong>{t.necessary}</strong>{t.necessaryText}</span></label>
      {categories.map((c) => <label key={c}><input type="checkbox" checked={choice[c]} onChange={(e) => setChoice({ ...choice, [c]: e.target.checked })} />
        <span><strong>{t[c]}</strong>{t[`${c}Text`]}{names(c) && <small>{names(c)}</small>}</span></label>)}
    </div>}
    <div className="cookie-actions">
      <button className="button" onClick={() => save(all(false))}>{t.reject}</button>
      <button className="button" onClick={() => save(all(true))}>{t.accept}</button>
      {details ? <button key="save" className="button" onClick={() => save(choice)}>{t.save}</button> : <button key="choose" className="text-link" onClick={() => setDetails(true)}>{t.choose}</button>}
    </div>
  </div>;
}
