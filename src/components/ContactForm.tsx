"use client";

import { PaperPlaneTilt } from "@phosphor-icons/react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { SiteSettings } from "@/lib/site";
import { localize, type Locale } from "@/lib/types";
import { trackLead } from "@/lib/trackers";
import { sendRequest } from "@/server/public-actions";

export function ContactForm({ form, tours, locale, compact = false, tourTitle }: { form: SiteSettings["form"]; tours: string[]; locale: Locale; compact?: boolean; tourTitle?: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setState("sending");
    const sent = await sendRequest({ ...data, tour: tourTitle || data.tour || "" }).catch(() => false);
    if (sent) { trackLead(tourTitle || data.tour || ""); router.push(localize("/multumim", locale)); }
    else setState("error");
  }
  return (
    <form className={`contact-form ${compact ? "compact" : ""}`} onSubmit={handleSubmit}>
      <div className="field-row"><label><span>{form.name} *</span><input autoComplete="name" name="name" required maxLength={200} placeholder={form.namePlaceholder} /></label><label><span>{form.email} *</span><input autoComplete="email" name="email" type="email" required maxLength={200} placeholder={form.emailPlaceholder} /></label></div>
      <div className="field-row"><label><span>{form.phone}</span><input autoComplete="tel" name="phone" type="tel" maxLength={60} placeholder={form.phonePlaceholder} /></label><label><span>{form.date}</span><input name="date" type="date" /></label></div>
      {!tourTitle && <label><span>{form.tour}</span><select name="tour"><option>{form.tourUnknown}</option>{tours.map((tour) => <option key={tour}>{tour}</option>)}</select></label>}
      <div className="field-row"><label><span>{form.guests}</span><select name="guests" defaultValue={form.guestOptions[1]?.label}>{form.guestOptions.map((o, i) => <option key={i}>{o.label}</option>)}</select></label><label><span>{form.language}</span><select name="language">{form.languageOptions.map((o, i) => <option key={i}>{o.label}</option>)}</select></label></div>
      <label><span>{tourTitle ? form.messageTour : form.message}</span><textarea name="message" maxLength={5000} rows={compact ? 3 : 5} placeholder={form.messagePlaceholder} /></label>
      <div className="sr-only" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <label className="checkbox"><input required type="checkbox" /><span>{form.consent}</span></label>
      {state === "error" && <p role="alert">{form.error}</p>}
      {form.note && <p className="form-note">{form.note}</p>}
      <button className="button button-solid" type="submit" disabled={state === "sending"}>{state === "sending" ? form.sending : tourTitle ? form.submitTour : form.submit}<PaperPlaneTilt weight="bold" /></button>
    </form>
  );
}
