"use server";
import { and, count, eq, gt } from "drizzle-orm";
import { locales } from "@/lib/types";
import { db } from "./db";
import { requests, subscribers } from "./schema";

const clip = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export async function sendRequest(input: Record<string, string>): Promise<boolean> {
  if (clip(input?.website, 10)) return true; // completat doar de roboți
  const name = clip(input?.name, 200), email = clip(input?.email, 200).toLowerCase();
  if (!name || !isEmail(email)) return false;
  const [{ value }] = await db.select({ value: count() }).from(requests).where(and(eq(requests.email, email), gt(requests.createdAt, new Date(Date.now() - 3_600_000))));
  if (value >= 10) return false;
  await db.insert(requests).values({
    name, email, phone: clip(input.phone, 60), date: clip(input.date, 20), guests: clip(input.guests, 60),
    language: clip(input.language, 60), tour: clip(input.tour, 200), message: clip(input.message, 5000),
  });
  return true;
}
export async function subscribe(input: string, locale: string): Promise<boolean> {
  const email = clip(input, 200).toLowerCase();
  if (!isEmail(email)) return false;
  await db.insert(subscribers).values({ email, locale: locales.find((l) => l === locale) ?? "ro" }).onConflictDoNothing();
  return true;
}
