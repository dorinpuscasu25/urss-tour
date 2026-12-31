import { Canvas } from "@/components/admin/canvas";
import { requireAdmin } from "@/server/auth";

export default async function CanvasPage() {
  await requireAdmin();
  return <Canvas />;
}
