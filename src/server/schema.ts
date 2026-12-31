import { boolean, customType, index, integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { DocContent, Kind } from "../lib/types";

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });
const at = (name: string) => timestamp(name, { withTimezone: true });

export const admins = pgTable("admins", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: at("created_at").notNull().defaultNow(),
  lastLoginAt: at("last_login_at"),
});

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  adminId: uuid("admin_id").notNull().references(() => admins.id, { onDelete: "cascade" }),
  expiresAt: at("expires_at").notNull(),
});

export const loginAttempts = pgTable("login_attempts", {
  id: serial("id").primaryKey(),
  key: text("key").notNull(),
  createdAt: at("created_at").notNull().defaultNow(),
}, (t) => [index("login_attempts_key").on(t.key, t.createdAt)]);

/** Paginile, tururile și articolele: aceeași structură, același editor. */
export const documents = pgTable("documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: text("kind").$type<Kind>().notNull(),
  slug: text("slug").notNull(),
  /** Paginile de care depinde site-ul: nu se șterg și nu își schimbă adresa. */
  locked: boolean("locked").notNull().default(false),
  position: integer("position").notNull().default(0),
  draft: jsonb("draft").$type<DocContent>().notNull(),
  published: jsonb("published").$type<DocContent>(),
  dirty: boolean("dirty").notNull().default(true),
  /** Crește la fiecare salvare, ca doi administratori să nu se suprascrie. */
  rev: integer("rev").notNull().default(1),
  updatedAt: at("updated_at").notNull().defaultNow(),
  updatedBy: text("updated_by"),
  publishedAt: at("published_at"),
}, (t) => [uniqueIndex("documents_kind_slug").on(t.kind, t.slug)]);

export const versions = pgTable("versions", {
  id: serial("id").primaryKey(),
  documentId: uuid("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
  content: jsonb("content").$type<DocContent>().notNull(),
  author: text("author"),
  createdAt: at("created_at").notNull().defaultNow(),
}, (t) => [index("versions_document").on(t.documentId, t.createdAt)]);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull(),
  updatedAt: at("updated_at").notNull().defaultNow(),
  updatedBy: text("updated_by"),
});

/** Imaginile stau în baza de date: un singur backup acoperă tot site-ul. */
export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  url: text("url").notNull().unique(),
  data: bytea("data"),
  width: integer("width"),
  height: integer("height"),
  size: integer("size"),
  createdAt: at("created_at").notNull().defaultNow(),
});

export const requests = pgTable("requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  date: text("date"),
  guests: text("guests"),
  language: text("language"),
  tour: text("tour"),
  message: text("message"),
  note: text("note"),
  status: text("status").$type<"new" | "progress" | "done">().notNull().default("new"),
  createdAt: at("created_at").notNull().defaultNow(),
});

export const subscribers = pgTable("subscribers", {
  email: text("email").primaryKey(),
  locale: text("locale"),
  createdAt: at("created_at").notNull().defaultNow(),
});
