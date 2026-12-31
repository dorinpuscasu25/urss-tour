import "server-only";
import { siteUrl } from "@/lib/site-url";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, count, eq, gt, lt } from "drizzle-orm";
import { db } from "./db";
import { admins, loginAttempts, sessions } from "./schema";
import { hashPassword, verifyPassword } from "./password";

const COOKIE = "rr_admin";
const DAYS = 14;
const WINDOW = 15 * 60_000;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");
export type Admin = { id: string; name: string; email: string };

export const currentAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db.select({ id: admins.id, name: admins.name, email: admins.email })
    .from(sessions).innerJoin(admins, eq(admins.id, sessions.adminId))
    .where(and(eq(sessions.tokenHash, hash(token)), gt(sessions.expiresAt, new Date())));
  return row ?? null;
});

/** Pentru pagini: trimite la logare dacă nu ești autentificat. */
export async function requireAdmin() {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

async function startSession(adminId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + DAYS * 86_400_000);
  await db.insert(sessions).values({ tokenHash: hash(token), adminId, expiresAt });
  const secure = (await headers()).get("x-forwarded-proto") === "https" || siteUrl().startsWith("https:");
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure, path: "/", expires: expiresAt });
}

const dummy = hashPassword("nu-exista-acest-cont");
export async function login(emailInput: string, password: string): Promise<string | null> {
  const email = emailInput.trim().toLowerCase();
  const since = new Date(Date.now() - WINDOW);
  const [{ value }] = await db.select({ value: count() }).from(loginAttempts).where(and(eq(loginAttempts.key, email), gt(loginAttempts.createdAt, since)));
  if (value >= 8) return "Prea multe încercări. Așteaptă 15 minute și încearcă din nou.";
  const [admin] = await db.select().from(admins).where(eq(admins.email, email));
  const valid = await verifyPassword(password, admin?.passwordHash ?? (await dummy));
  if (!admin || !valid) {
    await db.insert(loginAttempts).values({ key: email });
    return "Emailul sau parola nu sunt corecte.";
  }
  await db.delete(loginAttempts).where(eq(loginAttempts.key, email));
  await db.delete(loginAttempts).where(lt(loginAttempts.createdAt, since));
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db.update(admins).set({ lastLoginAt: new Date() }).where(eq(admins.id, admin.id));
  await startSession(admin.id);
  return null;
}

export async function logout() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.tokenHash, hash(token)));
  store.delete(COOKIE);
}

/** Schimbă parola și scoate contul de pe toate dispozitivele. */
export async function changePassword(adminId: string, password: string, keepCurrent: boolean) {
  await db.update(admins).set({ passwordHash: await hashPassword(password) }).where(eq(admins.id, adminId));
  await db.delete(sessions).where(eq(sessions.adminId, adminId));
  if (keepCurrent) await startSession(adminId);
}
