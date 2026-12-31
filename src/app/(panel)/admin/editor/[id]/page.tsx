import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Editor } from "@/components/admin/editor";
import { fieldData } from "@/server/admin-data";
import { requireAdmin } from "@/server/auth";
import { getArticles, getSettings, getTours } from "@/server/content";
import { db } from "@/server/db";
import { documents } from "@/server/schema";

export const metadata: Metadata = { title: "Editor" };
export default async function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [[doc], tours, articles, settings, data] = await Promise.all([db.select().from(documents).where(eq(documents.id, id)), getTours(), getArticles(), getSettings(), fieldData()]);
  if (!doc) notFound();
  return <Editor key={doc.id} initial={{ id, kind: doc.kind, slug: doc.slug, locked: doc.locked, rev: doc.rev, dirty: doc.dirty, published: !!doc.published, content: doc.draft }} tours={tours} articles={articles} settings={settings} data={data} />;
}
