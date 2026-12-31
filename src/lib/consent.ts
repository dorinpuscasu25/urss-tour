"use client";
import { useSyncExternalStore } from "react";

export const categories = ["analytics", "marketing", "external"] as const;
export type Category = (typeof categories)[number];
/** `asked`: serviciile despre care vizitatorul a fost întrebat. Dacă apare unul nou, întrebăm din nou. */
export type Consent = Record<Category, boolean> & { asked: string[] };

const COOKIE = "rr_consent";
const DAYS = 180;
const listeners = new Set<() => void>();
let lastRaw: string | undefined;
let last: Consent | null = null;

function read(): Consent | null {
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? "";
  if (raw === lastRaw) return last;
  lastRaw = raw;
  try {
    const value = JSON.parse(decodeURIComponent(raw));
    last = { analytics: value.analytics === true, marketing: value.marketing === true, external: value.external === true, asked: Array.isArray(value.asked) ? value.asked : [] };
  } catch { last = null; }
  return last;
}
export function saveConsent(consent: Consent) {
  const value = encodeURIComponent(JSON.stringify({ ...consent, date: new Date().toISOString() }));
  document.cookie = `${COOKIE}=${value}; path=/; max-age=${DAYS * 86400}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  listeners.forEach((l) => l());
}
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
/** undefined până se încarcă pagina, null dacă vizitatorul nu a ales încă. */
export const useConsent = () => useSyncExternalStore<Consent | null | undefined>(subscribe, read, () => undefined);

const OPEN = "rr:cookies";
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN));
export function onOpenCookieSettings(listener: () => void) {
  window.addEventListener(OPEN, listener);
  return () => window.removeEventListener(OPEN, listener);
}
