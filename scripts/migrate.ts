import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "../src/server/db";
await migrate(db, { migrationsFolder: "./drizzle" });
await pool.end();
console.log("Tabelele sunt la zi.");
