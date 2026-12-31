// Pregătește proiectul local: .env, Postgres în Docker, tabelele și conținutul inițial.
import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { execSync } from "node:child_process";

if (!existsSync(".env")) {
  const db = randomBytes(18).toString("hex");
  writeFileSync(".env", `POSTGRES_PASSWORD=${db}
DATABASE_URL=postgresql://urss_tours:${db}@localhost:5434/urss_tours
SITE_URL=http://localhost:3000
ADMIN_EMAIL=admin@redroute.md
ADMIN_PASSWORD=${randomBytes(9).toString("base64url")}
`, { mode: 0o600 });
  console.log("Am creat .env. Datele de logare sunt acolo: ADMIN_EMAIL și ADMIN_PASSWORD.");
}
const run = (command) => execSync(command, { stdio: "inherit" });
run("docker compose up -d --wait");
run("npm run db:migrate");
run("npm run db:seed");
