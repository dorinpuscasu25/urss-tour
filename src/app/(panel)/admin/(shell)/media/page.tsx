import type { Metadata } from "next";
import { MediaLibrary } from "@/components/admin/media";
import { PageTitle } from "@/components/admin/ui";
import { listMedia } from "@/server/admin-actions";
import { requireAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Fotografii" };
export default async function Media() {
  await requireAdmin();
  return <><PageTitle eyebrow="Conținut" title="Fotografii" description="Fotografiile se micșorează singure, ca site-ul să rămână rapid. Apasă pe una ca să vezi unde este folosită." /><MediaLibrary initial={await listMedia()} /></>;
}
