# Red Route

Site în trei limbi (RO, EN, RU) cu panou de administrare. Next.js + PostgreSQL.

## Pornire pe calculator

Ai nevoie de Node.js 20.9 sau mai nou și de Docker Desktop pornit.

```bash
npm install
npm run setup
npm run dev
```

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin
- Datele de logare sunt în `.env` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`). Sunt folosite doar la prima
  instalare; parola se schimbă apoi din admin, la „Contul meu”.

`npm run setup` se poate rula din nou oricând: nu suprascrie ce există deja.

## Cum se folosește adminul

- **Pagini / Tururi → Editează**: tragi secțiuni din stânga în pagină, apeși pe un text ca să îl
  scrii direct, apeși pe o fotografie ca să o schimbi. RO / EN / RU se aleg din bara de sus.
- Modificările se salvează singure ca ciornă. Vizitatorii le văd după **Publică**.
- **Istoric** (ceasul din bara de sus) readuce o variantă mai veche.
- **Traduceri** arată toate textele unei pagini, cu cele trei limbi alăturate.
- **Setări site**: meniu, logo, subsol, formular, categorii, culori, limbi.
- **Administratori**: orice administrator are acces la tot.

## Publicare pe internet

Site-ul rulează la https://ussrtours.com, în Docker, în spatele nginx și Cloudflare. Orice push pe
ramura `main` pornește `.github/workflows/deploy.yml`: verifică codul, construiește imaginea și o
trimite pe server. Conținutul din baza de date nu este atins, în afară de tabelele noi.

Pe server, în `/opt/ussrtours`: `compose.yaml`, `deploy.sh` (ambele din folderul `deploy/`), `.env`
cu `POSTGRES_PASSWORD` și `APP_PORT`, și `backups/`. Dacă schimbi fișierele din `deploy/`, copiază-le
din nou pe server. În GitHub, la Settings → Secrets and variables → Actions, sunt secretele `DEPLOY_KEY`,
`DEPLOY_TARGET` și `DEPLOY_KNOWN_HOSTS`.

Administrator nou, din terminalul serverului:

```bash
docker compose exec app node tools/create-admin.mjs adresa@exemplu.md
```

Fotografiile încărcate stau în baza de date, deci un backup al bazei acoperă tot conținutul.

## Pentru programatori

- `src/blocks/definitions.ts`: secțiunile și câmpurile lor. Formularele din admin, traducerile și
  curățarea datelor pornesc de aici. `src/blocks/render.tsx`: cum arată pe site.
- `src/components/admin/`: editorul și panoul. `src/server/`: baza de date, logarea, acțiunile.
- După o schimbare în `src/server/schema.ts`: `npm run db:generate`, apoi `npm run db:migrate`.
- Verificări: `npm run typecheck`, `npm run lint`.
