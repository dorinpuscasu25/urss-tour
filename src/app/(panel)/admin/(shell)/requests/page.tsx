import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { RequestList } from "@/components/admin/requests";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { requests } from "@/server/schema";

export const metadata: Metadata = { title: "Cereri de rezervare" };
export default async function Requests() {
  await requireAdmin();
  return <><PageTitle eyebrow="Privire de ansamblu" title="Cereri de rezervare" description="Tot ce trimit vizitatorii prin formularele de pe site." /><RequestList rows={await db.select().from(requests).orderBy(desc(requests.createdAt)).limit(1000)} /></>;
}
