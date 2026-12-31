import type { Metadata } from "next";
import "../fonts";
import "./admin.css";
import { UiProvider } from "@/components/admin/ui";

export const metadata: Metadata = { title: { default: "Administrare — Red Route", template: "%s — Administrare" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ro"><body><UiProvider>{children}</UiProvider></body></html>;
}
