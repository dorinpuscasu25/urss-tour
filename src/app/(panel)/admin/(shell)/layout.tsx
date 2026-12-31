import { count, eq } from "drizzle-orm";
import { Shell } from "@/components/admin/shell";
import { requireAdmin } from "@/server/auth";
import { getSettings } from "@/server/content";
import { db } from "@/server/db";
import { requests } from "@/server/schema";

export default async function ShellLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [[{ value }], settings] = await Promise.all([db.select({ value: count() }).from(requests).where(eq(requests.status, "new")), getSettings()]);
  return <Shell name={admin.name} email={admin.email} site={String(settings.header.name)} mark={String(settings.header.mark)} fresh={value}>{children}</Shell>;
}
