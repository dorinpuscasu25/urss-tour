"use server";
import { and, count, desc, eq, max, min, ne, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { createBlock, infoFields, seoFields } from "@/blocks/definitions";
import { emptyProps } from "@/blocks/fields";
import { allGroups } from "@/lib/settings-defs";
import { slugify, tr, type DocContent, type Kind, type Props } from "@/lib/types";
import { changePassword, currentAdmin, login, logout, type Admin } from "./auth";
import { cleanDoc, cleanProps } from "./clean";
import { db } from "./db";
import { hashPassword, verifyPassword } from "./password";
import { admins, documents, media, requests, settings, subscribers, versions } from "./schema";

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const fail = (error: string) => ({ ok: false as const, error });
const done = { ok: true as const };
const KEEP_VERSIONS = 30;

/** Fiecare acțiune trece pe aici: fără sesiune validă nu se execută nimic. */
async function guard(): Promise<Admin> {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function loginAction(_: string | null, form: FormData): Promise<string | null> {
  const error = await login(String(form.get("email") ?? "").slice(0, 200), String(form.get("password") ?? "").slice(0, 200));
  if (error) return error;
  redirect("/admin");
}
export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

/* ---------- Pagini și tururi ---------- */
const templates: Record<string, string[]> = {
  simple: ["pageHero", "text"],
  present: ["pageHero", "imageText", "values", "cta"],
  cover: ["hero", "columns", "gallery", "booking"],
  article: ["articleHero", "text", "journal", "cta"],
  tour: ["tourHero", "tourStory", "gallery", "itinerary", "included", "reviews", "booking"],
};
async function freeSlug(kind: Kind, wanted: string) {
  const base = slugify(wanted) || { page: "pagina", tour: "tur", article: "articol" }[kind];
  const taken = new Set((await db.select({ slug: documents.slug }).from(documents).where(eq(documents.kind, kind))).map((r) => r.slug));
  const reserved = new Set(["travel", "admin", "api", "media", "ro", "en", "ru"]);
  for (let i = 1; ; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    if (!taken.has(slug) && !reserved.has(slug)) return slug;
  }
}
async function nextPosition(kind: Kind) {
  if (kind === "article") {
    // Articolele noi apar primele.
    const [first] = await db.select({ value: min(documents.position) }).from(documents).where(eq(documents.kind, kind));
    return (first.value ?? 1) - 1;
  }
  const [row] = await db.select({ value: max(documents.position) }).from(documents).where(eq(documents.kind, kind));
  return (row.value ?? -1) + 1;
}
export async function createDocument(kind: Kind, name: string, template: string): Promise<Result<{ id: string }>> {
  const admin = await guard();
  const title = String(name).trim().slice(0, 200);
  if (!title) return fail("Scrie un nume.");
  const slug = await freeSlug(kind, title);
  // Tur pornit de la altul: se copiază tot, în afară de nume și de textele pentru Google.
  if (kind === "tour" && template) {
    const [source] = await db.select({ draft: documents.draft }).from(documents).where(and(eq(documents.id, template), eq(documents.kind, "tour")));
    if (!source) return fail("Turul de la care pornești nu mai există. Alege altul.");
    const draft = cleanDoc("tour", { slug, info: { ...source.draft.info, title: { ro: title }, shortTitle: { ro: title }, visible: true }, seo: emptyProps(seoFields), blocks: source.draft.blocks });
    const [row] = await db.insert(documents).values({ kind, slug, draft, position: await nextPosition(kind), updatedBy: admin.name }).returning({ id: documents.id });
    return { ok: true, id: row.id };
  }
  const blocks = (templates[kind === "page" ? template : kind] ?? templates.simple).map(createBlock);
  const hero = blocks[0];
  if (kind === "page") hero.props.title = { ro: title };
  const info = { ...emptyProps(infoFields(kind)), title: { ro: title }, ...(kind !== "page" && { visible: true }), ...(kind === "tour" && { shortTitle: { ro: title }, priceUnit: { ro: "grup", en: "group", ru: "группа" }, start: { ro: "Chișinău", en: "Chișinău", ru: "Кишинёв" } }) };
  const draft = cleanDoc(kind, { slug, info, seo: emptyProps(seoFields), blocks });
  const [row] = await db.insert(documents).values({ kind, slug, draft, position: await nextPosition(kind), updatedBy: admin.name }).returning({ id: documents.id });
  return { ok: true, id: row.id };
}
export async function duplicateDocument(id: string): Promise<Result<{ id: string }>> {
  const admin = await guard();
  const [source] = await db.select().from(documents).where(eq(documents.id, id));
  if (!source) return fail("Nu am găsit originalul.");
  const title = `${tr(source.draft.info.title, "ro")} (copie)`;
  const slug = await freeSlug(source.kind, title);
  const draft = { ...source.draft, slug, info: { ...source.draft.info, title: { ...source.draft.info.title, ro: title } } };
  const [row] = await db.insert(documents).values({ kind: source.kind, slug, draft, position: await nextPosition(source.kind), updatedBy: admin.name }).returning({ id: documents.id });
  return { ok: true, id: row.id };
}

export type SaveResult = Result<{ rev: number }> & { conflict?: boolean };
const conflict = { ok: false as const, conflict: true, error: "Altcineva a modificat pagina între timp. Reîncarcă pagina ca să vezi ultima variantă." };

export async function saveDraft(id: string, rev: number, content: DocContent): Promise<SaveResult> {
  const admin = await guard();
  const [doc] = await db.select({ kind: documents.kind }).from(documents).where(eq(documents.id, id));
  if (!doc) return fail("Pagina a fost ștearsă.");
  const [row] = await db.update(documents).set({ draft: cleanDoc(doc.kind, content), dirty: true, rev: rev + 1, updatedAt: new Date(), updatedBy: admin.name })
    .where(and(eq(documents.id, id), eq(documents.rev, rev))).returning({ rev: documents.rev });
  return row ? { ok: true, rev: row.rev } : conflict;
}
export async function publishDocument(id: string, rev: number, content: DocContent): Promise<SaveResult & { slug?: string }> {
  const admin = await guard();
  const [doc] = await db.select().from(documents).where(eq(documents.id, id));
  if (!doc) return fail("Pagina a fost ștearsă.");
  const clean = cleanDoc(doc.kind, content);
  if (!tr(clean.info.title, "ro").trim()) return fail("Scrie numele în română înainte de publicare (în „Setări”).");
  clean.slug = doc.locked ? doc.slug : clean.slug;
  if (!doc.locked) {
    if (!clean.slug) return fail("Scrie adresa paginii (în „Setări”).");
    if (["travel", "admin", "api", "media", "ro", "en", "ru"].includes(clean.slug)) return fail(`Adresa „${clean.slug}” este rezervată. Alege alta.`);
    const [same] = await db.select({ id: documents.id }).from(documents).where(and(eq(documents.kind, doc.kind), eq(documents.slug, clean.slug), ne(documents.id, id)));
    if (same) return fail(`Adresa „${clean.slug}” este folosită deja de altă pagină. Alege alta.`);
  }
  const row = await db.transaction(async (tx) => {
    const [updated] = await tx.update(documents).set({ draft: clean, published: clean, slug: clean.slug, dirty: false, rev: rev + 1, updatedAt: new Date(), publishedAt: new Date(), updatedBy: admin.name })
      .where(and(eq(documents.id, id), eq(documents.rev, rev))).returning({ rev: documents.rev });
    if (!updated) return null;
    // Prima publicare din admin păstrează și varianta dinainte.
    const [{ value }] = await tx.select({ value: count() }).from(versions).where(eq(versions.documentId, id));
    if (!value && doc.published) await tx.insert(versions).values({ documentId: id, content: doc.published, author: "Varianta inițială", createdAt: doc.publishedAt ?? doc.updatedAt });
    await tx.insert(versions).values({ documentId: id, content: clean, author: admin.name });
    await tx.execute(sql`delete from versions where document_id = ${id} and id not in (select id from versions where document_id = ${id} order by id desc limit ${KEEP_VERSIONS})`);
    return updated;
  });
  return row ? { ok: true, rev: row.rev, slug: clean.slug } : conflict;
}
export async function listVersions(id: string) {
  await guard();
  return db.select({ id: versions.id, author: versions.author, createdAt: versions.createdAt }).from(versions).where(eq(versions.documentId, id)).orderBy(desc(versions.id));
}
export async function getVersion(versionId: number): Promise<DocContent | null> {
  await guard();
  const [row] = await db.select({ content: versions.content }).from(versions).where(eq(versions.id, versionId));
  return row?.content ?? null;
}
export async function unpublishDocument(id: string): Promise<Result> {
  await guard();
  const [row] = await db.update(documents).set({ published: null, dirty: true, rev: sql`${documents.rev} + 1` }).where(and(eq(documents.id, id), eq(documents.locked, false))).returning({ id: documents.id });
  return row ? done : fail("Această pagină nu poate fi ascunsă.");
}
export async function deleteDocument(id: string): Promise<Result> {
  await guard();
  const [row] = await db.delete(documents).where(and(eq(documents.id, id), eq(documents.locked, false))).returning({ id: documents.id });
  return row ? done : fail("Această pagină nu poate fi ștearsă.");
}
export async function reorderDocuments(ids: string[]): Promise<Result> {
  await guard();
  await db.transaction(async (tx) => { for (const [position, id] of ids.entries()) await tx.update(documents).set({ position }).where(eq(documents.id, id)); });
  return done;
}
export async function setTourVisible(id: string, visible: boolean): Promise<Result> {
  await guard();
  const [doc] = await db.select().from(documents).where(and(eq(documents.id, id), ne(documents.kind, "page")));
  if (!doc) return fail("Nu mai există.");
  const apply = (content: DocContent) => ({ ...content, info: { ...content.info, visible } });
  await db.update(documents).set({ draft: apply(doc.draft), published: doc.published && apply(doc.published), rev: doc.rev + 1 }).where(eq(documents.id, id));
  return done;
}

/* ---------- Setări ---------- */
export async function saveSettings(key: string, value: Props): Promise<Result<{ value: Props }>> {
  const admin = await guard();
  const group = allGroups.find((g) => g.key === key);
  if (!group) return fail("Setare necunoscută.");
  const clean = cleanProps(group.fields, value);
  const wrong = group.fields.find((f) => f.pattern && String(value?.[f.name] ?? "").trim() && !clean[f.name]);
  if (wrong) return fail(`Codul de la „${wrong.label}” nu pare corect. Ar trebui să arate ca ${wrong.placeholder}.`);
  const values = { value: clean, updatedAt: new Date(), updatedBy: admin.name };
  await db.insert(settings).values({ key, ...values }).onConflictDoUpdate({ target: settings.key, set: values });
  return { ok: true, value: clean };
}

/* ---------- Imagini ---------- */
const mediaColumns = { id: media.id, name: media.name, url: media.url, width: media.width, height: media.height, size: media.size, createdAt: media.createdAt };
export async function listMedia() {
  await guard();
  return db.select(mediaColumns).from(media).orderBy(desc(media.createdAt), media.name);
}
export async function renameMedia(id: string, name: string): Promise<Result> {
  await guard();
  await db.update(media).set({ name: String(name).trim().slice(0, 200) || "Fotografie" }).where(eq(media.id, id));
  return done;
}
/** Unde apare o imagine: ciorne, pagini publicate și setări. */
async function usage(url: string) {
  const docs = await db.select({ draft: documents.draft }).from(documents)
    .where(sql`strpos(${documents.draft}::text || coalesce(${documents.published}::text, ''), ${JSON.stringify(url)}) > 0`);
  const groups = await db.select({ key: settings.key }).from(settings).where(sql`strpos(${settings.value}::text, ${JSON.stringify(url)}) > 0`);
  return [...docs.map((d) => tr(d.draft.info.title, "ro")), ...groups.map((g) => `Setări: ${allGroups.find((a) => a.key === g.key)?.label}`)];
}
export async function mediaUsage(url: string) {
  await guard();
  return usage(url);
}
export async function deleteMedia(id: string): Promise<Result> {
  await guard();
  const [row] = await db.select({ url: media.url }).from(media).where(eq(media.id, id));
  if (!row) return done;
  const used = await usage(row.url);
  if (used.length) return fail(`Fotografia este folosită în: ${used.join(", ")}. Înlocuiește-o acolo înainte să o ștergi.`);
  await db.delete(media).where(eq(media.id, id));
  return done;
}

/* ---------- Cereri și abonați ---------- */
export async function updateRequest(id: string, change: { status?: "new" | "progress" | "done"; note?: string }): Promise<Result> {
  await guard();
  const set: { status?: "new" | "progress" | "done"; note?: string } = {};
  if (change.status && ["new", "progress", "done"].includes(change.status)) set.status = change.status;
  if (typeof change.note === "string") set.note = change.note.slice(0, 5000);
  if (Object.keys(set).length) await db.update(requests).set(set).where(eq(requests.id, id));
  return done;
}
export async function deleteRequest(id: string): Promise<Result> {
  await guard();
  await db.delete(requests).where(eq(requests.id, id));
  return done;
}
export async function deleteSubscriber(email: string): Promise<Result> {
  await guard();
  await db.delete(subscribers).where(eq(subscribers.email, email));
  return done;
}

/* ---------- Administratori ---------- */
const badPassword = (password: string) => (password.length < 10 ? "Parola trebuie să aibă cel puțin 10 caractere." : password.length > 200 ? "Parola este prea lungă." : null);
const uniqueViolation = (error: unknown) => ((error as { cause?: { code?: string }; code?: string }).cause?.code ?? (error as { code?: string }).code) === "23505";

export async function addAdmin(input: { name: string; email: string; password: string }): Promise<Result> {
  await guard();
  const name = input.name.trim().slice(0, 100), email = input.email.trim().toLowerCase().slice(0, 200);
  if (!name) return fail("Scrie numele.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Adresa de email nu este corectă.");
  const bad = badPassword(input.password);
  if (bad) return fail(bad);
  try {
    await db.insert(admins).values({ name, email, passwordHash: await hashPassword(input.password) });
  } catch (error) {
    if (uniqueViolation(error)) return fail("Există deja un administrator cu acest email.");
    throw error;
  }
  return done;
}
export async function resetAdminPassword(id: string, password: string): Promise<Result> {
  const me = await guard();
  if (id === me.id) return fail("Parola ta se schimbă din „Contul meu”.");
  const bad = badPassword(password);
  if (bad) return fail(bad);
  await changePassword(id, password, false);
  return done;
}
export async function removeAdmin(id: string): Promise<Result> {
  const me = await guard();
  if (id === me.id) return fail("Nu îți poți șterge propriul cont.");
  await db.delete(admins).where(eq(admins.id, id));
  return done;
}
export async function updateProfile(input: { name: string; email: string }): Promise<Result> {
  const me = await guard();
  const name = input.name.trim().slice(0, 100), email = input.email.trim().toLowerCase().slice(0, 200);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Completează numele și un email corect.");
  try {
    await db.update(admins).set({ name, email }).where(eq(admins.id, me.id));
  } catch (error) {
    if (uniqueViolation(error)) return fail("Emailul este folosit de alt administrator.");
    throw error;
  }
  return done;
}
export async function changeOwnPassword(current: string, password: string): Promise<Result> {
  const me = await guard();
  const [row] = await db.select({ hash: admins.passwordHash }).from(admins).where(eq(admins.id, me.id));
  if (!(await verifyPassword(current, row.hash))) return fail("Parola actuală nu este corectă.");
  const bad = badPassword(password);
  if (bad) return fail(bad);
  await changePassword(me.id, password, true);
  return done;
}
