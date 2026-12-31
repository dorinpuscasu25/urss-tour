import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { TranslationForm } from "@/components/admin/translation-form";
import { allGroups } from "@/lib/settings-defs";
import { tr } from "@/lib/types";
import { requireAdmin } from "@/server/auth";
import { getSettings } from "@/server/content";
import { db } from "@/server/db";
import { documents } from "@/server/schema";

export const metadata: Metadata = { title: "Traduceri" };
export default async function Translate({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const group = allGroups.find((g) => g.key === id);
  if (group) return <TranslationForm target={{ type: "settings", key: id, name: group.label }} initial={(await getSettings())[id]} />;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [doc] = await db.select().from(documents).where(eq(documents.id, id));
  if (!doc) notFound();
  return <TranslationForm target={{ type: "doc", id, kind: doc.kind, rev: doc.rev, dirty: doc.dirty, name: tr(doc.draft.info.title, "ro") }} initial={doc.draft} />;
}
