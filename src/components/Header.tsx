"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, List, X } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import type { SiteSettings } from "@/lib/site";
import { localeNames, localize, type Locale } from "@/lib/types";

export function Brand({ header, light }: { header: SiteSettings["header"]; light?: boolean }) {
  return <span className={light ? "brand brand-light" : "brand"}>
    {header.logo ? <Image src={header.logo} alt={header.name} width={160} height={48} className="brand-logo" /> : <><span className="brand-mark">{header.mark}</span><span><strong>{header.name}</strong><small>{header.tagline}</small></span></>}
  </span>;
}

export function Header({ header, texts, locale, active }: { header: SiteSettings["header"]; texts: Record<string, string>; locale: Locale; active: Locale[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // Middleware-ul adaugă intern „/ro”; adresa fără limbă e aceeași în toate limbile.
  const bare = pathname.replace(/^\/(ro|en|ru)(?=\/|$)/, "") || "/";
  useEffect(() => setOpen(false), [pathname]);
  const languages = active.length > 1 && <div className="language-switch" role="group" aria-label={texts.language}>{active.map((l) =>
    <a key={l} href={localize(bare, l)} hrefLang={l} lang={l} title={localeNames[l]} aria-current={l === locale ? "true" : undefined}>{l}</a>)}</div>;

  return (
    <header className="site-header">
      <div className="shell header-row">
        <Link href={localize("/", locale)} aria-label={header.name}><Brand header={header} /></Link>
        <nav className="desktop-nav">
          {header.links.map(({ label, url }, i) => <Link className={bare === url ? "active" : ""} href={localize(url, locale)} key={i}>{label}</Link>)}
        </nav>
        <div className="header-side">{languages}{header.button && <Link className="button button-small desktop-cta" href={localize(header.url || "/", locale)}>{header.button} <ArrowUpRight weight="bold" /></Link>}
          <button className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? texts.close : texts.openMenu}>
            {open ? <X size={24} /> : <List size={26} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="mobile-menu">
          {header.links.map(({ label, url }, index) => <Link href={localize(url, locale)} key={index} onClick={() => setOpen(false)}><span>0{index + 1}</span>{label}</Link>)}
          {header.button && <Link className="button" href={localize(header.url || "/", locale)} onClick={() => setOpen(false)}>{header.button} <ArrowUpRight /></Link>}
        </div>
      )}
    </header>
  );
}
