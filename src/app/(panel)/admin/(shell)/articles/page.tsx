import type { Metadata } from "next";
import { DocumentList } from "@/components/admin/documents";
import { PageTitle } from "@/components/admin/ui";
import { documentRows } from "@/server/admin-data";
import { requireAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Jurnal" };
export default async function Articles({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireAdmin();
  return <><PageTitle eyebrow="Conținut" title="Jurnal" description="Articolele tale. Fiecare are pagina lui și apare pe cardurile din blocul „Articole”." /><DocumentList kind="article" rows={await documentRows("article")} create={"nou" in (await searchParams)} /></>;
}
