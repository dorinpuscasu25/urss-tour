import type { Metadata } from "next";
import { DocumentList } from "@/components/admin/documents";
import { PageTitle } from "@/components/admin/ui";
import { documentRows } from "@/server/admin-data";
import { requireAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Tururi" };
export default async function Tours({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireAdmin();
  return <><PageTitle eyebrow="Conținut" title="Tururi" description="Fiecare tur are pagina lui, cu preț, traseu, fotografii și formular de rezervare." /><DocumentList kind="tour" rows={await documentRows("tour")} create={"nou" in (await searchParams)} /></>;
}
