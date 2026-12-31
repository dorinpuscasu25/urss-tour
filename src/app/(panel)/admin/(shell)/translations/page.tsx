import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { PageTitle } from "@/components/admin/ui";
import { translatables } from "@/blocks/fields";
import { allGroups } from "@/lib/settings-defs";
import { docTranslatables, missing } from "@/lib/translation";
import { tr } from "@/lib/types";
import { requireAdmin } from "@/server/auth";
import { getSettings } from "@/server/content";
import { db } from "@/server/db";
import { documents } from "@/server/schema";

export const metadata: Metadata = { title: "Traduceri" };
export default async function Translations() {
  await requireAdmin();
  const [docs, settings] = await Promise.all([db.select().from(documents).orderBy(asc(documents.position)), getSettings()]);
  const groups = [
    { title: "Pagini", rows: docs.filter((d) => d.kind === "page").map((d) => ({ id: d.id, name: tr(d.draft.info.title, "ro"), items: docTranslatables("page", d.draft) })) },
    { title: "Tururi", rows: docs.filter((d) => d.kind === "tour").map((d) => ({ id: d.id, name: tr(d.draft.info.title, "ro"), items: docTranslatables("tour", d.draft) })) },
    { title: "Jurnal", rows: docs.filter((d) => d.kind === "article").map((d) => ({ id: d.id, name: tr(d.draft.info.title, "ro"), items: docTranslatables("article", d.draft) })) },
    { title: "Peste tot pe site", rows: allGroups.map((g) => ({ id: g.key, name: g.label, items: translatables(g.fields, settings[g.key]) })) },
  ];
  return <><PageTitle eyebrow="Conținut" title="Traduceri" description="Scrii engleza și rusa lângă textul în română. Ce nu este tradus apare pe site în română." />
    {groups.map((group) => <section className="ad-card ad-translation-list" key={group.title}><div className="ad-card-heading"><h2>{group.title}</h2></div>{group.rows.map((row) => <Link key={row.id} href={`/admin/translations/${row.id}`}><strong>{row.name}</strong>{(["en", "ru"] as const).map((l) => {
      const left = missing(row.items, l), percent = row.items.length ? Math.floor(((row.items.length - left) / row.items.length) * 100) : 100;
      return <span key={l}><b>{l.toUpperCase()}</b><i><u style={{ width: `${percent}%` }} /></i><small>{left ? `${left} ${left === 1 ? "lipsește" : "lipsesc"}` : "Complet"}</small></span>;
    })}</Link>)}</section>)}</>;
}
