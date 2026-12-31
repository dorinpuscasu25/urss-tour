/** Creează un administrator cu parolă generată: node tools/create-admin.mjs adresa@exemplu.md */
import { randomBytes } from "node:crypto";
import { db, pool } from "../src/server/db";
import { hashPassword } from "../src/server/password";
import { admins } from "../src/server/schema";

const email = (process.argv[2] ?? "").trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Scrie adresa de email a administratorului.");
const password = randomBytes(15).toString("base64url");
const added = await db.insert(admins).values({ name: "Administrator", email, passwordHash: await hashPassword(password) }).onConflictDoNothing().returning({ id: admins.id });
await pool.end();
if (!added.length) throw new Error("Există deja un administrator cu acest email.");
console.log(`Email: ${email}\nParola: ${password}`);
