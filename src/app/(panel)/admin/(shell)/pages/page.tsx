import type { Metadata } from "next";
import { DocumentList } from "@/components/admin/documents";
import { PageTitle } from "@/components/admin/ui";
import { documentRows } from "@/server/admin-data";
import { requireAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Pagini" };
export default async function Pages() {
  await requireAdmin();
  return <><PageTitle eyebrow="Conținut" title="Pagini" description="Prima pagină, despre noi, contact și orice altă pagină vrei să adaugi." /><DocumentList kind="page" rows={await documentRows("page")} /></>;
}
