import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { SubscriberList } from "@/components/admin/subscribers";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { subscribers } from "@/server/schema";

export const metadata: Metadata = { title: "Abonați" };
export default async function Subscribers() {
  await requireAdmin();
  return <><PageTitle eyebrow="Administrare" title="Abonați la newsletter" description="Adresele lăsate în subsolul site-ului. Le poți descărca și folosi în programul tău de newsletter." /><SubscriberList rows={await db.select().from(subscribers).orderBy(desc(subscribers.createdAt))} /></>;
}
