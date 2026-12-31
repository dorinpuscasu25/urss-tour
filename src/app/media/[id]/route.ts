import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { media } from "@/server/schema";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const [row] = await db.select({ data: media.data }).from(media).where(eq(media.id, id));
  if (!row?.data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(row.data), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
