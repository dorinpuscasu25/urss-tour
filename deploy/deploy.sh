#!/usr/bin/env bash
# Primește imaginea de la GitHub Actions prin SSH, actualizează tabelele și pornește versiunea nouă.
# Dacă versiunea nouă nu pornește, revine la cea dinainte. Nu atinge alte site-uri de pe server.
set -euo pipefail
cd /opt/ussrtours
exec 9>.deploy.lock
flock -n 9 || { echo "Alt deploy este în curs."; exit 1; }

docker image inspect ussrtours:latest >/dev/null 2>&1 && docker tag ussrtours:latest ussrtours:previous
gunzip | docker load

rollback() {
  # Jurnalul rămâne pe server: cel din GitHub Actions poate fi public.
  docker compose logs --tail 200 app > ultima-eroare.log 2>&1 || true
  if docker image inspect ussrtours:previous >/dev/null 2>&1; then
    echo "Versiunea nouă nu a pornit. Revin la cea dinainte."
    docker tag ussrtours:previous ussrtours:latest
    docker compose up -d --wait app
  fi
  exit 1
}
docker compose up -d --wait postgres
mkdir -p backups
docker compose exec -T postgres pg_dump -U ussrtours -Fc ussrtours > backups/inainte-de-deploy.dump
docker compose run --rm -T --no-deps app node tools/migrate.mjs </dev/null || rollback
docker compose up -d --wait app || rollback
echo "Site-ul rulează cu versiunea nouă."
