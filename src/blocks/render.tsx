import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Clock, MapPin, UsersThree, X } from "@phosphor-icons/react/dist/ssr";
import { Carousel } from "@/components/Carousel";
import { ContactForm } from "@/components/ContactForm";
import { Href } from "@/components/Href";
import { Embed } from "@/components/Embed";
import { Gallery } from "@/components/Gallery";
import { ArticleCard } from "@/components/ArticleCard";
import { TourCard } from "@/components/TourCard";
import { TourCatalog } from "@/components/TourCatalog";
import { getPath, isL, localize, tr, type Block, type Kind, type Locale, type Props } from "@/lib/types";
import type { ArticleView, SiteSettings, TourView } from "@/lib/site";
import { blockDef, infoFields } from "./definitions";
import type { Field } from "./fields";
import { Editable, EditableImage } from "./editable";

export type RenderContext = {
  kind: Kind;
  /** Adresa documentului afișat, ca un articol să nu se recomande pe sine. */
  slug: string;
  locale: Locale;
  /** Datele documentului, netraduse (titlul turului, prețul…). */
  info: Props;
  tours: TourView[];
  articles: ArticleView[];
  site: SiteSettings;
  /** Prezent doar în editor. */
  edit?: { selected: string | null };
};

const lines = (value: string): ReactNode => value.split("\n").flatMap((part, i) => (i ? [<br key={i} />, part] : [part]));
const fieldAt = (fields: Field[], path: string): Field | undefined => {
  const [name, , ...rest] = path.split(".");
  const field = fields.find((f) => f.name === name);
  return rest.length ? fieldAt(field?.fields ?? [], rest.join(".")) : field;
};

/** Citește textele și pozele unui bloc; în editor le face editabile pe loc. */
function reader(id: string, source: Props, fields: Field[], ctx: RenderContext, selected: boolean) {
  const v = (path: string) => tr(getPath(source, path), ctx.locale);
  return {
    v,
    raw: (path: string) => getPath(source, path),
    has: (path: string) => !!v(path) || selected,
    f: (path: string): ReactNode => {
      if (!ctx.edit) return lines(v(path));
      const value = getPath(source, path);
      const own = isL(value) ? (value[ctx.locale] ?? "") : v(path);
      return <Editable block={id} path={path} value={own} placeholder={v(path) || fieldAt(fields, path)?.label || "Scrie aici…"} multiline={fieldAt(fields, path)?.type === "area"} />;
    },
    rich: (path: string, className = "") => <div className={`rich ${className}`} data-path={path} dangerouslySetInnerHTML={{ __html: v(path) }} />,
    /** Fotografie care umple containerul (containerul are position: relative). */
    img: (path: string, alt: string, sizes: string, priority = false) => {
      const src = v(path);
      return <>
        {src && <Image src={src} alt={alt} fill sizes={sizes} priority={priority} />}
        {ctx.edit && <EditableImage block={id} path={path} empty={!src} />}
      </>;
    },
    items: (path: string) => (getPath(source, path) as Props[] | undefined) ?? [],
  };
}
type Reader = ReturnType<typeof reader>;
type ViewProps = { b: Block; r: Reader; ctx: RenderContext; info: Reader };

const Kicker = ({ r, light, path = "kicker" }: { r: Reader; light?: boolean; path?: string }) =>
  r.has(path) ? <span className={light ? "kicker light" : "kicker"}>{r.f(path)}</span> : null;
const Heading = ({ r, text = true }: { r: Reader; text?: boolean }) => <>
  <Kicker r={r} />
  {(r.has("title") || (text && r.has("text"))) && <div className="section-heading"><h2>{r.f("title")}</h2>{text && r.has("text") && <p>{r.f("text")}</p>}</div>}
</>;
function Go({ r, ctx, n = "", className = "button", icon }: { r: Reader; ctx: RenderContext; n?: string; className?: string; icon?: ReactNode }) {
  return r.has(`button${n}`) ? <Href url={r.v(`url${n}`)} ctx={ctx} className={className}>{r.f(`button${n}`)} {icon}</Href> : null;
}

const Hint = ({ ctx, children }: { ctx: RenderContext; children: ReactNode }) => (ctx.edit ? <p className="ed-hint">{children}</p> : null);

export function videoEmbed(url: string) {
  const youtube = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return vimeo ? `https://player.vimeo.com/video/${vimeo[1]}` : "";
}

const views: Record<string, (props: ViewProps) => ReactNode> = {
  heading: ({ r, b }) => <div className={`shell heading-block ${b.props.align === "center" ? "is-center" : ""}`}><Heading r={r} /></div>,
  text: ({ r, b }) => <div className={b.props.width === "wide" ? "shell" : "narrow"}>{r.rich("body")}</div>,
  image: ({ r, b }) => <figure className={`image-block ${b.props.size === "full" ? "" : b.props.size === "narrow" ? "narrow" : "shell"}`}>
    <div className="image-block-frame">{r.img("image", r.v("alt"), b.props.size === "narrow" ? "800px" : "100vw")}</div>
    {r.has("caption") && <figcaption>{r.f("caption")}</figcaption>}
  </figure>,
  buttons: ({ r, b, ctx }) => <div className={`shell hero-actions ${b.props.align === "center" ? "is-center" : ""}`}>
    {r.items("items").map((item, i) => <Href key={item.id ?? i} url={item.url} ctx={ctx} className={`button ${item.look === "solid" ? "button-solid" : ""}`}>{r.f(`items.${i}.label`)}</Href>)}
  </div>,
  columns: ({ r, b, ctx }) => <div className="shell columns-block" style={{ "--columns": b.props.count } as React.CSSProperties}>
    {r.items("items").map((item, i) => <article key={item.id ?? i}>
      {(item.image || ctx.edit?.selected === b.id) && <div className="columns-image">{r.img(`items.${i}.image`, r.v(`items.${i}.title`), "(max-width:900px) 100vw,50vw")}</div>}
      {r.has(`items.${i}.title`) && <h3>{r.f(`items.${i}.title`)}</h3>}
      {r.rich(`items.${i}.body`)}
      {r.has(`items.${i}.button`) && <Href url={item.url} ctx={ctx} className="text-link">{r.f(`items.${i}.button`)}</Href>}
    </article>)}
  </div>,
  gallery: ({ r, ctx }) => {
    const photos = r.items("images").map((item, i) => ({ src: item.image as string, alt: r.v(`images.${i}.alt`) })).filter((p) => p.src);
    return <div className="shell"><Heading r={r} />{photos.length ? <Gallery photos={photos} texts={ctx.site.texts} /> : <Hint ctx={ctx}>Adaugă fotografii din panoul din stânga.</Hint>}</div>;
  },
  video: ({ r, ctx }) => {
    const src = videoEmbed(r.v("url"));
    return <figure className="shell image-block">
      {src ? <Embed src={src} title={r.v("caption") || "Video"} always={!!ctx.edit} texts={ctx.site.cookies} /> : <Hint ctx={ctx}>Pune linkul clipului în panoul din stânga (YouTube sau Vimeo).</Hint>}
      {r.has("caption") && <figcaption>{r.f("caption")}</figcaption>}
    </figure>;
  },
  map: ({ r, ctx }) => r.v("address")
    ? <div className="shell"><Embed className="embed-map" src={`https://www.google.com/maps?q=${encodeURIComponent(r.v("address"))}&hl=${ctx.locale}&output=embed`} title={r.v("address")} always={!!ctx.edit} texts={ctx.site.cookies} /></div>
    : <Hint ctx={ctx}>Scrie adresa în panoul din stânga.</Hint>,
  spacer: ({ b }) => <div className={`shell spacer spacer-${b.props.size}`}>{b.props.line && <hr />}</div>,

  hero: ({ r, ctx }) => <>
    <div className="home-hero-bg">{r.img("image", r.v("alt"), "100vw", true)}</div>
    <span className="hero-index">{r.v("number")}</span>
    <div className="shell home-hero-content">
      <Kicker r={r} light />
      <h1>{r.f("title")}{r.has("accent") && <><br /><em>{r.f("accent")}</em></>}</h1>
      <div className="hero-intro">
        <div>{r.has("text") && <p className="hero-copy">{r.f("text")}</p>}<div className="hero-actions"><Go r={r} ctx={ctx} className="button button-solid" icon={<ArrowRight />} /><Go r={r} ctx={ctx} n="2" className="button button-light" /></div></div>
        {(r.v("stamp") || r.v("badge")) && <div className="hero-ticket"><span className="stamp-round"><span>{r.f("stamp")}</span></span><strong>{r.f("badge")}</strong><small>{r.f("badgeText")}</small></div>}
      </div>
    </div>
  </>,
  pageHero: ({ r, b, ctx }) => <div className={b.props.width === "narrow" ? "narrow" : "shell"}>
    <Kicker r={r} /><h1>{r.f("title")}</h1>{r.has("text") && <p>{r.f("text")}</p>}
    {(r.has("button") || r.has("button2")) && <div className="hero-actions"><Go r={r} ctx={ctx} className="button button-solid" /><Go r={r} ctx={ctx} n="2" /></div>}
  </div>,
  imageText: ({ r, b, ctx }) => <div className={`shell about-opening ${b.props.side === "right" ? "is-reversed" : ""}`}>
    <div className="about-photo">{r.img("image", r.v("alt"), "(max-width:900px) 100vw,50vw")}</div>
    <div><Kicker r={r} />{r.has("title") && <h2>{r.f("title")}</h2>}{r.has("lead") && <p className="lead-copy">{r.f("lead")}</p>}{r.rich("body")}<Go r={r} ctx={ctx} icon={<ArrowRight />} /></div>
  </div>,
  values: ({ r }) => <div className="shell"><Heading r={r} text={false} /><div className="value-grid">{r.items("items").map((item, i) =>
    <article key={item.id ?? i}><b>{String(i + 1).padStart(2, "0")}</b><h3>{r.f(`items.${i}.title`)}</h3><p>{r.f(`items.${i}.text`)}</p></article>)}</div></div>,
  manifesto: ({ r }) => <div className="shell manifesto-grid">
    <div><Kicker r={r} />{r.has("title") && <h2>{r.f("title")}</h2>}{r.has("text") && <p className="manifesto-copy">{r.f("text")}</p>}</div>
    <div className="principles">{r.items("items").map((item, i) => <div className="principle" key={item.id ?? i}><div><h3>{r.f(`items.${i}.title`)}</h3><p>{r.f(`items.${i}.text`)}</p></div></div>)}</div>
  </div>,
  journal: ({ r, b, ctx }) => {
    const others = ctx.articles.filter((a) => ctx.kind !== "article" || a.slug !== ctx.slug);
    const shown = b.props.mode === "chosen" ? ((b.props.articles as string[]) ?? []).flatMap((id) => others.find((a) => a.id === id) ?? []) : b.props.mode === "all" ? others : others.slice(0, Number(b.props.count) || 3);
    return <div className="shell"><Heading r={r} />
      {shown.length ? <div className={`journal-grid ${shown.length === 3 ? "" : "is-even"}`} style={{ "--columns": Math.min(3, shown.length) } as React.CSSProperties}>{shown.map((a) => <ArticleCard key={a.id} article={a} locale={ctx.locale} />)}</div>
        : <Hint ctx={ctx}>Nu ai încă articole de arătat aici. Le adaugi din meniul „Jurnal”.</Hint>}
      {r.has("button") && <div className="tours-more"><Go r={r} ctx={ctx} icon={<ArrowUpRight />} /></div>}
    </div>;
  },
  articleHero: ({ ctx, info }) => <>
    <div className="narrow"><div className="breadcrumbs"><Link href={localize("/jurnal", ctx.locale)}>{ctx.site.texts.articles}</Link></div>
      {info.has("tag") && <span className="kicker">{info.f("tag")}</span>}<h1>{info.f("title")}</h1>{info.has("summary") && <p>{info.f("summary")}</p>}</div>
    {(info.v("image") || ctx.edit) && <div className="shell"><div className="article-photo">{info.img("image", info.v("alt"), "(max-width:1290px) 100vw,1240px", true)}</div></div>}
  </>,
  story: ({ r, ctx }) => <div className="shell home-about-layout">
    <div><Kicker r={r} />{r.has("title") && <h2>{r.f("title")}</h2>}{r.has("text") && <p>{r.f("text")}</p>}<Go r={r} ctx={ctx} icon={<ArrowRight />} /></div>
    {(r.v("note") || r.v("noteKicker") || ctx.edit) && <div className="home-about-note"><Kicker r={r} path="noteKicker" /><p>{r.f("note")}</p>{r.has("noteLink") && <Href url={r.v("noteUrl")} ctx={ctx} className="text-link">{r.f("noteLink")} <ArrowUpRight /></Href>}</div>}
  </div>,
  cta: ({ r, ctx }) => <div className="shell"><Kicker r={r} light /><h2>{r.f("title")}</h2>{r.has("text") && <p>{r.f("text")}</p>}<Go r={r} ctx={ctx} className="button button-light" icon={<ArrowRight />} /></div>,
  faq: ({ r, ctx }) => <div className="narrow"><Heading r={r} text={false} /><div className="faq-list">{r.items("items").map((item, i) =>
    <details key={item.id ?? i} open={!!ctx.edit || undefined}><summary>{r.f(`items.${i}.question`)}</summary>{r.rich(`items.${i}.answer`)}</details>)}</div></div>,
  reviews: ({ r, ctx }) => {
    const reviews = ctx.site.reviews.items;
    return <div className="shell"><Heading r={r} />{reviews.length ? <Carousel label={ctx.site.texts.reviews} texts={ctx.site.texts}>{reviews.map((review, i) =>
      <article className="review-card" key={i}><span className="review-experience">{review.experience}</span><blockquote>„{review.quote}”</blockquote><p>{lines(review.text)}</p><div className="review-author"><strong>{review.author}</strong><span>{review.location}</span></div></article>)}</Carousel>
      : <Hint ctx={ctx}>Nu ai încă recenzii. Le adaugi din meniul „Recenzii”.</Hint>}</div>;
  },

  tours: ({ r, b, ctx }) => {
    const chosen = b.props.mode === "chosen" ? (b.props.tours as string[]).flatMap((id) => ctx.tours.find((t) => t.id === id) ?? []) : ctx.tours.slice(0, Number(b.props.count) || 4);
    return <div className="shell"><Heading r={r} />
      {b.props.mode === "catalog" ? <TourCatalog tours={ctx.tours} categories={ctx.site.categories.items} texts={ctx.site.texts} locale={ctx.locale} />
        : chosen.length ? <div className="tour-grid">{chosen.map((tour, i) => <TourCard key={tour.id} tour={tour} index={i} texts={ctx.site.texts} locale={ctx.locale} />)}</div>
          : <Hint ctx={ctx}>Alege tururile din panoul din stânga.</Hint>}
      {r.has("button") && <div className="tours-more"><Go r={r} ctx={ctx} icon={<ArrowUpRight />} /></div>}
    </div>;
  },
  booking: ({ r, ctx, info }) => <div className="shell booking-layout"><div><Kicker r={r} light /><h2>{r.f("title")}</h2>{r.rich("body")}</div>
    <ContactForm form={ctx.site.form} tours={ctx.tours.map((t) => t.title)} locale={ctx.locale} tourTitle={ctx.kind === "tour" ? info.v("title") : undefined} compact /></div>,
  contact: ({ r, ctx }) => <div className="shell contact-layout"><aside className="contact-details">{r.items("items").map((item, i) =>
    <div className="contact-item" key={item.id ?? i}><span>{r.f(`items.${i}.label`)}</span>{item.url ? <Href url={item.url} ctx={ctx}>{r.f(`items.${i}.value`)}</Href> : <strong>{r.f(`items.${i}.value`)}</strong>}</div>)}
    {r.has("note") && <p>{r.f("note")}</p>}</aside><ContactForm form={ctx.site.form} tours={ctx.tours.map((t) => t.title)} locale={ctx.locale} /></div>,

  tourHero: ({ r, ctx, info }) => {
    const { texts, categories } = ctx.site;
    const category = categories.items.find((c) => c.id === ctx.info.category)?.label;
    return <>
      <div className="tour-hero-image">{info.img("image", info.v("title"), "100vw", true)}</div>
      <div className="shell tour-hero-content"><div className="breadcrumbs"><Link href={localize("/expeditii", ctx.locale)}>{texts.tours}</Link><span>/</span><span>{info.v("shortTitle") || info.v("title")}</span></div>
        <span className="kicker light">{[category, info.v("location")].filter(Boolean).join(" · ")}</span><h1>{info.f("title")}</h1><p>{info.f("summary")}</p><Go r={r} ctx={ctx} className="button button-solid" icon={<ArrowRight />} /></div>
      <div className="shell tour-facts"><div><Clock /><span>{texts.duration}<strong>{info.f("duration")}</strong></span></div><div><UsersThree /><span>{texts.group}<strong>{info.f("group")}</strong></span></div><div><MapPin /><span>{texts.start}<strong>{info.f("start")}</strong></span></div>
        <div><span>{texts.priceFrom}</span><strong className="fact-price">€{ctx.info.price}</strong>{info.has("priceUnit") && <small>/ {info.f("priceUnit")}</small>}</div></div>
    </>;
  },
  tourStory: ({ r }) => <><div className="shell tour-story"><div><Kicker r={r} /><h2>{r.f("title")}</h2></div><div>{r.has("lead") && <p className="lead-copy">{r.f("lead")}</p>}{r.has("text") && <p>{r.f("text")}</p>}</div></div>
    {r.items("items").length > 0 && <div className="shell highlight-grid">{r.items("items").map((item, i) => <article key={item.id ?? i}><span>{String(i + 1).padStart(2, "0")}</span><h3>{r.f(`items.${i}.title`)}</h3><p>{r.f(`items.${i}.text`)}</p></article>)}</div>}</>,
  itinerary: ({ r, ctx }) => <div className="shell"><Heading r={r} /><Carousel label={ctx.site.texts.itinerary} texts={ctx.site.texts}>{r.items("items").map((item, i) =>
    <article className="itinerary-card" key={item.id ?? i}><div className="itinerary-image">{r.img(`items.${i}.image`, r.v(`items.${i}.title`), "(max-width:650px) 100vw,50vw")}</div><div className="itinerary-body"><span className="kicker">{r.f(`items.${i}.label`)}</span><h3>{r.f(`items.${i}.title`)}</h3>
      <ul>{((item.activities as Props[]) ?? []).map((a, j) => <li key={a.id ?? j}>{r.f(`items.${i}.activities.${j}.text`)}</li>)}</ul></div></article>)}</Carousel></div>,
  included: ({ r }) => <div className="shell included-layout"><div><Kicker r={r} /><h2>{r.f("title")}</h2>{r.has("text") && <p>{r.f("text")}</p>}</div>
    <div className="included-box"><h3>{r.f("yesTitle")}</h3>{r.items("yes").map((item, i) => <p key={item.id ?? i}><Check weight="bold" /><span>{r.f(`yes.${i}.text`)}</span></p>)}</div>
    <div className="included-box muted-box"><h3>{r.f("noTitle")}</h3>{r.items("no").map((item, i) => <p key={item.id ?? i}><X /><span>{r.f(`no.${i}.text`)}</span></p>)}</div></div>,
};

/** Clasele de bază ale secțiunii, pentru blocurile care nu sunt o secțiune obișnuită. */
const base: Record<string, string> = {
  hero: "home-hero", articleHero: "page-hero article-hero", pageHero: "page-hero", tourHero: "tour-hero", cta: "booking-cta", image: "section section-plain", buttons: "section section-plain", heading: "section section-heading-only",
  spacer: "spacer-section", story: "section home-about", booking: "section booking-section", text: "section legal-copy", video: "section section-plain", map: "section section-plain",
};

export function BlockView({ block, ctx }: { block: Block; ctx: RenderContext }) {
  const def = blockDef(block.type);
  const view = views[block.type];
  if (!def || !view || (block.hidden && !ctx.edit)) return null;
  // Un articol fără alte articole de recomandat nu arată o secțiune goală.
  if (block.type === "journal" && !ctx.edit && !ctx.articles.some((a) => ctx.kind !== "article" || a.slug !== ctx.slug)) return null;
  if (block.type === "reviews" && !ctx.site.reviews.items.length && !ctx.edit) return null;
  const { style } = block;
  const selected = ctx.edit?.selected === block.id;
  const className = [base[block.type] ?? "section", style.background && `bg-${style.background}`, style.space && `space-${style.space}`,
    style.hideMobile && "hide-mobile", style.hideDesktop && "hide-desktop"].filter(Boolean).join(" ");
  return <section className={className} id={style.anchor || undefined} data-index={block.type === "pageHero" ? block.props.number : undefined}>
    {view({ b: block, r: reader(block.id, block.props, def.fields, ctx, selected), ctx, info: reader("@info", ctx.info, infoFields(ctx.kind), ctx, selected) })}
  </section>;
}

/** Meniul lipit de sus de pe pagina unui tur: secțiunile care au „Text în meniul turului”. */
export function TourNav({ blocks, ctx }: { blocks: Block[]; ctx: RenderContext }) {
  const links = blocks.filter((b) => !b.hidden && b.style.anchor && tr(b.style.navLabel, ctx.locale));
  if (ctx.kind !== "tour") return null;
  return <nav className="tour-subnav"><div className="shell"><div>{links.map((b) => <a key={b.id} href={`#${b.style.anchor}`}>{tr(b.style.navLabel, ctx.locale)}</a>)}</div>
    {blocks.some((b) => b.style.anchor === "rezervare" && !b.hidden) && <a className="button button-small button-solid" href="#rezervare">{ctx.site.texts.subnavButton}</a>}</div></nav>;
}
