import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { currentAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { media } from "@/server/schema";

const MAX = 30 * 1024 * 1024;
const error = (message: string, status: number) => Response.json({ error: message }, { status });

/** Primește o fotografie, o micșorează la o mărime potrivită pentru web și o salvează. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== (request.headers.get("x-forwarded-host") ?? request.headers.get("host"))) return error("Cerere respinsă.", 403);
  if (!(await currentAdmin())) return error("Sesiunea a expirat. Autentifică-te din nou.", 401);
  if (Number(request.headers.get("content-length")) > MAX + 10_000) return error("Fotografia este prea mare. Limita este de 30 MB.", 413);
  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return error("Nu am primit nicio fotografie.", 400);
  if (file.size > MAX) return error("Fotografia este prea mare. Limita este de 30 MB.", 413);
  try {
    const { data, info } = await sharp(Buffer.from(await file.arrayBuffer())).rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    const id = randomUUID();
    const [row] = await db.insert(media).values({ id, name: file.name.replace(/\.[^.]+$/, "").slice(0, 200) || "Fotografie", url: `/media/${id}`, data, width: info.width, height: info.height, size: info.size })
      .returning({ id: media.id, name: media.name, url: media.url, width: media.width, height: media.height, size: media.size, createdAt: media.createdAt });
    return Response.json(row);
  } catch (cause) {
    console.error("Procesarea fotografiei a eșuat:", cause);
    return error("Nu am putut citi fotografia. Folosește un fișier JPG, PNG sau WebP.", 415);
  }
}
