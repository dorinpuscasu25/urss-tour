import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { PageTitle } from "@/components/admin/ui";
import { fieldData } from "@/server/admin-data";
import { requireAdmin } from "@/server/auth";
import { getSettings } from "@/server/content";

export const metadata: Metadata = { title: "Recenzii" };
export default async function Reviews() {
  await requireAdmin();
  const [settings, data] = await Promise.all([getSettings(), fieldData()]);
  return <><PageTitle eyebrow="Conținut" title="Recenzii" description="Le scrii o singură dată și apar peste tot unde ai pus blocul „Recenzii”." /><SettingsForm groupKey="reviews" initial={settings.reviews} data={data} /></>;
}
