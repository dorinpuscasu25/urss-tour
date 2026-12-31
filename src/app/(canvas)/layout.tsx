import type { Metadata } from "next";
import "../globals.css";
import "../fonts";
import "./canvas.css";

export const metadata: Metadata = { title: "Pagina în editor", robots: { index: false } };
export default function CanvasLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ro"><body>{children}</body></html>;
}
