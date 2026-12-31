import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { Team } from "@/components/admin/team";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { admins } from "@/server/schema";

export const metadata: Metadata = { title: "Administratori" };
export default async function TeamPage() {
  const me = await requireAdmin();
  const rows = await db.select({ id: admins.id, name: admins.name, email: admins.email, lastLoginAt: admins.lastLoginAt }).from(admins).orderBy(asc(admins.createdAt));
  return <><PageTitle eyebrow="Administrare" title="Administratori" description="Toți administratorii pot edita tot site-ul." /><Team rows={rows} me={me.id} /></>;
}
