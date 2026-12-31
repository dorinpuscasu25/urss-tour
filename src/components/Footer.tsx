"use client";

import { ArrowRight, FacebookLogo, InstagramLogo, TelegramLogo, TiktokLogo, WhatsappLogo, YoutubeLogo } from "@phosphor-icons/react";
import { FormEvent, useState } from "react";
import { openCookieSettings } from "@/lib/consent";
import type { SiteSettings } from "@/lib/site";
import type { Locale } from "@/lib/types";
import { subscribe } from "@/server/public-actions";
import { Brand } from "./Header";
import { Href } from "./Href";

const social: [RegExp, typeof InstagramLogo][] = [[/instagram\.com/, InstagramLogo], [/wa\.me|whatsapp\.com/, WhatsappLogo], [/facebook\.com/, FacebookLogo], [/t\.me|telegram/, TelegramLogo], [/tiktok\.com/, TiktokLogo], [/youtube\.com|youtu\.be/, YoutubeLogo]];

export function Footer({ site, locale }: { site: SiteSettings; locale: Locale }) {
  const { footer, header, form } = site;
  const [state, setState] = useState<"idle" | "sent" | "error">("idle");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    setState((await subscribe(email, locale).catch(() => false)) ? "sent" : "error");
  }
  // Lângă linkul spre politica de confidențialitate, sau în ultima coloană.
  const policy = footer.columns.findIndex((c) => c.links.some((l) => l.url === site.cookies.policyUrl));
  const cookiesColumn = policy < 0 ? footer.columns.length - 1 : policy;
  const year = (text: string) => text.replace("{an}", String(new Date().getFullYear()));
  return (
    <footer className="footer">
      {footer.newsletter && <div className="shell footer-newsletter">
        <div><span className="kicker light">{footer.newsletterKicker}</span><h2>{footer.newsletterTitle}</h2></div>
        {state === "sent" ? <p className="newsletter-success" role="status">{footer.newsletterSuccess}</p> : <div>
          <form onSubmit={submit} className="newsletter-form"><label className="sr-only" htmlFor="newsletter">{form.email}</label><input required type="email" name="email" maxLength={200} id="newsletter" placeholder={footer.newsletterPlaceholder} /><button aria-label={footer.newsletterKicker}><ArrowRight /></button></form>
          {state === "error" && <p role="alert" className="newsletter-success">{form.error}</p>}</div>}
      </div>}
      <div className="shell footer-main">
        <div className="footer-brand"><Brand header={header} light /><p>{footer.about}</p></div>
        {footer.columns.map((column, i) => <div key={i}><p className="footer-label">{column.title}</p>{column.links.map((link, j) => {
          const Icon = social.find(([match]) => match.test(link.url))?.[1];
          return <Href key={j} url={link.url} ctx={{ locale }}>{Icon && <Icon />} {link.label}</Href>;
        })}{i === cookiesColumn && <button type="button" className="footer-cookies" onClick={openCookieSettings}>{site.cookies.footer}</button>}</div>)}
      </div>
      <div className="shell footer-bottom"><span>{year(footer.bottom1)}</span><span>{year(footer.bottom2)}</span><span>{year(footer.bottom3)}</span></div>
    </footer>
  );
}
