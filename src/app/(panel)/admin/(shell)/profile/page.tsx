import type { Metadata } from "next";
import { Profile } from "@/components/admin/team";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Contul meu" };
export default async function ProfilePage() {
  const { name, email } = await requireAdmin();
  return <><PageTitle eyebrow="Cont" title="Contul meu" /><Profile name={name} email={email} /></>;
}
