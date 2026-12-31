import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globals = globalThis as unknown as { pool?: Pool };
export const pool = (globals.pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 10 }));
export const db: NodePgDatabase<typeof schema> = drizzle(pool, { schema });
