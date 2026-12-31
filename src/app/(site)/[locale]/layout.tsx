import type { Metadata } from "next";
import "../../globals.css";
import "../../fonts";
import { CookieConsent } from "@/components/CookieConsent";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { resolveSite, themeVars } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";
import { locales, type Locale } from "@/lib/types";
import { activeLocales, getSettings } from "@/server/content";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ locale: string }> };
const localeOf = async (params: Params["params"]): Promise<Locale> => {
  const { locale } = await params;
  return locales.find((l) => l === locale) ?? "ro";
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { general } = resolveSite(await getSettings(), await localeOf(params));
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: general.title, template: `%s ${general.suffix}` },
    description: general.description,
    openGraph: { siteName: general.title, images: general.image ? [general.image] : undefined },
  };
}

export default async function SiteLayout({ children, params }: Params & { children: React.ReactNode }) {
  const locale = await localeOf(params);
  const site = resolveSite(await getSettings(), locale);
  return (
    <html lang={locale} style={themeVars(site.general)}>
      <body>
        <Header header={site.header} texts={site.texts} locale={locale} active={activeLocales(site.general)} />
        <main>{children}</main>
        <Footer site={site} locale={locale} />
        <CookieConsent site={site} locale={locale} />
      </body>
    </html>
  );
}
