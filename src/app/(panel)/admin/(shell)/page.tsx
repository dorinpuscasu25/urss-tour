import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { ArrowUpRight, Compass, FileText, Image as ImageIcon, Inbox, Languages, Newspaper, Plus, Settings } from "lucide-react";
import { PageTitle } from "@/components/admin/ui";
import { when } from "@/lib/when";
import { tr } from "@/lib/types";
import { requireAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { documents, media, requests } from "@/server/schema";

export default async function Overview() {
  const admin = await requireAdmin();
  const [docs, [photos], [fresh], latest] = await Promise.all([
    db.select({ id: documents.id, kind: documents.kind, draft: documents.draft, dirty: documents.dirty, published: documents.publishedAt, updatedAt: documents.updatedAt, updatedBy: documents.updatedBy }).from(documents).orderBy(desc(documents.updatedAt)),
    db.select({ value: count() }).from(media), db.select({ value: count() }).from(requests).where(eq(requests.status, "new")),
    db.select().from(requests).orderBy(desc(requests.createdAt)).limit(5),
  ]);
  const drafts = docs.filter((d) => d.dirty).length;
  const stats = [
    { label: "Cereri noi", value: fresh.value, detail: fresh.value ? "Așteaptă un răspuns" : "Ai răspuns la toate", icon: Inbox, href: "/admin/requests", color: "red" },
    { label: "Tururi", value: docs.filter((d) => d.kind === "tour").length, detail: "Adaugă, ascunde, reordonează", icon: Compass, href: "/admin/tours", color: "sand" },
    { label: "Pagini", value: docs.filter((d) => d.kind === "page").length, detail: drafts ? `${drafts} cu modificări nepublicate` : "Totul este publicat", icon: FileText, href: "/admin/pages", color: "olive" },
    { label: "Fotografii", value: photos.value, detail: "În biblioteca ta", icon: ImageIcon, href: "/admin/media", color: "ink" },
  ];
  const home = docs.find((d) => d.kind === "page" && d.draft.slug === "");
  return <>
    <PageTitle eyebrow="Bun venit" title={`Salut, ${admin.name.split(" ")[0]}!`} description="De aici schimbi tot ce se vede pe site: texte, fotografii, tururi și traduceri." action={<><Link href="/admin/tours?nou" className="ad-button"><Plus size={16} />Tur nou</Link>{home && <Link href={`/admin/editor/${home.id}`} className="ad-button ad-button-primary">Editează prima pagină</Link>}</>} />
    <div className="ad-stat-grid">{stats.map((s) => <Link href={s.href} key={s.label} className="ad-card ad-stat-card"><div><span className={`ad-stat-icon is-${s.color}`}><s.icon size={20} /></span><ArrowUpRight size={16} /></div><p>{s.label}</p><strong>{s.value}</strong><small>{s.detail}</small></Link>)}</div>
    <div className="ad-overview-columns">
      <section className="ad-card"><div className="ad-card-heading"><div><h2>Ultimele cereri</h2><p>Trimise din formularele de pe site</p></div><Link className="ad-text-link" href="/admin/requests">Vezi toate</Link></div>
        {latest.length ? <ul className="ad-rows">{latest.map((r) => <li key={r.id}><Link href={`/admin/requests#${r.id}`}><span className="ad-avatar">{r.name[0]?.toUpperCase()}</span><span><strong>{r.name}</strong><small>{r.tour || "Fără tur ales"} · {when(r.createdAt)}</small></span>{r.status === "new" && <em className="ad-badge is-red">Nouă</em>}</Link></li>)}</ul> : <p className="ad-empty">Când cineva completează formularul, cererea apare aici.</p>}</section>
      <section className="ad-card"><div className="ad-card-heading"><div><h2>Modificate recent</h2><p>Continuă de unde ai rămas</p></div></div>
        <ul className="ad-rows">{docs.slice(0, 5).map((d) => <li key={d.id}><Link href={`/admin/editor/${d.id}`}><span className="ad-avatar">{d.kind === "tour" ? <Compass size={16} /> : d.kind === "article" ? <Newspaper size={16} /> : <FileText size={16} />}</span><span><strong>{tr(d.draft.info.title, "ro")}</strong><small>{when(d.updatedAt)}{d.updatedBy && ` · ${d.updatedBy}`}</small></span>{d.dirty && <em className="ad-badge">Nepublicat</em>}</Link></li>)}</ul></section>
    </div>
    <div className="ad-shortcuts">{[{ href: "/admin/settings/header", icon: Settings, title: "Meniu și logo", text: "Schimbă meniul de sus" }, { href: "/admin/translations", icon: Languages, title: "Traduceri", text: "Vezi ce lipsește în engleză și rusă" }, { href: "/admin/media", icon: ImageIcon, title: "Încarcă fotografii", text: "Trage-le direct din calculator" }].map((s) => <Link key={s.href} href={s.href} className="ad-card"><s.icon size={20} /><span><strong>{s.title}</strong><small>{s.text}</small></span></Link>)}</div>
  </>;
}
