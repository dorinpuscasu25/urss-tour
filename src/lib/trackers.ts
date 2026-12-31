import type { Consent } from "./consent";

/** Codurile din Setări → Marketing și trackere. Nimic de aici nu se încarcă fără acordul vizitatorului. */
export type TrackerIds = { gtm: string; ga4: string; googleAds: string; meta: string; tiktok: string; clarity: string };
export const trackerInfo: { key: keyof TrackerIds; name: string; needs: ("analytics" | "marketing")[] }[] = [
  { key: "gtm", name: "Google Tag Manager", needs: ["analytics", "marketing"] },
  { key: "ga4", name: "Google Analytics", needs: ["analytics"] },
  { key: "clarity", name: "Microsoft Clarity", needs: ["analytics"] },
  { key: "googleAds", name: "Google Ads", needs: ["marketing"] },
  { key: "meta", name: "Meta Pixel (Facebook, Instagram)", needs: ["marketing"] },
  { key: "tiktok", name: "TikTok Pixel", needs: ["marketing"] },
];
export const activeTrackers = (ids: TrackerIds) => trackerInfo.filter((t) => ids[t.key]);

/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, prefer-rest-params, prefer-spread */
const w = () => window as any;
const loaded = new Set<string>();
let adsTarget = "";

function script(src: string) {
  const el = document.createElement("script");
  el.async = true;
  el.src = src;
  document.head.append(el);
}
function once(key: string, run: () => void) {
  if (loaded.has(key)) return;
  loaded.add(key);
  run();
}
// Google cere obiectul „arguments”, nu un array.
function gtag(..._args: unknown[]) { w().dataLayer.push(arguments); }

function googleConsent(consent: Consent) {
  const state = (on: boolean) => (on ? "granted" : "denied");
  return { analytics_storage: state(consent.analytics), ad_storage: state(consent.marketing), ad_user_data: state(consent.marketing), ad_personalization: state(consent.marketing) };
}

export function loadTrackers(ids: TrackerIds, consent: Consent) {
  const allowed = activeTrackers(ids).filter((t) => t.needs.some((c) => consent[c])).map((t) => t.key);
  const has = (key: keyof TrackerIds) => allowed.includes(key);

  if (has("gtm") || has("ga4") || has("googleAds")) {
    w().dataLayer ??= [];
    w().gtag ??= gtag;
    once("consent", () => gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" }));
    gtag("consent", "update", googleConsent(consent));
    w().dataLayer.push({ event: "cookie_consent_update", consent_analytics: consent.analytics, consent_marketing: consent.marketing });
  }
  if (has("gtm")) once("gtm", () => {
    w().dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    script(`https://www.googletagmanager.com/gtm.js?id=${ids.gtm}`);
  });
  const google = (id: string) => {
    once("gtag", () => { script(`https://www.googletagmanager.com/gtag/js?id=${id}`); gtag("js", new Date()); });
    once(id, () => gtag("config", id));
  };
  if (has("ga4")) google(ids.ga4);
  if (has("googleAds")) { google(ids.googleAds.split("/")[0]); adsTarget = ids.googleAds.includes("/") ? ids.googleAds : ""; }
  if (has("clarity")) once("clarity", () => {
    const clarity: any = (w().clarity = function () { (clarity.q ??= []).push(arguments); });
    script(`https://www.clarity.ms/tag/${ids.clarity}`);
  });
  if (has("clarity")) w().clarity("consentv2", { ad_Storage: consent.marketing ? "granted" : "denied", analytics_Storage: "granted" });
  if (has("meta")) once("meta", () => {
    const fbq: any = (w().fbq = w()._fbq = function () { if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments); else fbq.queue.push(arguments); });
    Object.assign(fbq, { push: fbq, loaded: true, version: "2.0", queue: [] });
    script("https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", ids.meta);
    fbq("track", "PageView");
  });
  if (has("tiktok")) once("tiktok", () => {
    w().TiktokAnalyticsObject = "ttq";
    const ttq: any = (w().ttq = w().ttq || []);
    ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
    ttq.setAndDefer = (target: any, method: string) => { target[method] = function () { target.push([method, ...Array.from(arguments)]); }; };
    for (const method of ttq.methods) ttq.setAndDefer(ttq, method);
    const url = "https://analytics.tiktok.com/i18n/pixel/events.js";
    ttq._i = { [ids.tiktok]: Object.assign([], { _u: url }) };
    ttq._t = { [ids.tiktok]: Date.now() };
    ttq._o = { [ids.tiktok]: {} };
    script(`${url}?sdkid=${ids.tiktok}&lib=ttq`);
    ttq.page();
  });
}

/** Cerere de rezervare trimisă. Pleacă doar numele turului, fără datele persoanei. */
export function trackLead(tour: string) {
  if (loaded.has("gtm")) w().dataLayer.push({ event: "cerere_rezervare", tur: tour });
  if (loaded.has("gtag")) {
    gtag("event", "generate_lead", { tour });
    if (adsTarget) gtag("event", "conversion", { send_to: adsTarget });
  }
  if (loaded.has("meta")) w().fbq("track", "Lead", { content_name: tour });
  if (loaded.has("tiktok")) w().ttq.track("SubmitForm", { content_name: tour });
}

/** La retragerea acordului: ștergem cookie-urile lăsate de servicii pe domeniul nostru. */
export function clearTrackerCookies() {
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (/^(_ga|_gid|_gat|_gcl|_fbp|_fbc|_ttp|_tt_|ttcsid|_clck|_clsk)/.test(name))
      for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}
