import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DefIcon } from "@/components/admin/icons";
import { SettingsForm } from "@/components/admin/settings-form";
import { PageTitle } from "@/components/admin/ui";
import { settingsGroups } from "@/lib/settings-defs";
import { fieldData } from "@/server/admin-data";
import { requireAdmin } from "@/server/auth";
import { getSettings } from "@/server/content";

export const metadata: Metadata = { title: "Setări site" };
export default async function SettingsPage({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin();
  const { key } = await params;
  if (!settingsGroups.some((g) => g.key === key)) notFound();
  const [settings, data] = await Promise.all([getSettings(), fieldData()]);
  return <><PageTitle eyebrow="Administrare" title="Setări site" description="Lucrurile care sunt la fel pe toate paginile." />
    <div className="ad-settings"><nav aria-label="Setări">{settingsGroups.map((g) => <Link key={g.key} href={`/admin/settings/${g.key}`} aria-current={g.key === key ? "page" : undefined}><DefIcon name={g.icon} size={18} />{g.label}</Link>)}</nav><SettingsForm key={key} groupKey={key} initial={settings[key]} data={data} /></div></>;
}
