#!/usr/bin/env bash
# Copie les contenus de la base locale (Docker) vers la base de production Neon, une seule fois,
# au lancement (REL-01, décision D3). Les messages de contact ne sont jamais copiés.
#
#   bash scripts/copy-content-to-production.sh
#
# Prérequis : base locale démarrée (pnpm db:up), migrations appliquées sur la production,
# PROD_DIRECT_URL dans .env.production.local (fichier ignoré par Git, jamais affiché).
# Garde-fous : refuse une cible qui contient déjà des contenus ; copie en une seule transaction
# (tout ou rien).
set -euo pipefail

cd "$(dirname "$0")/.."
set -a
# shellcheck disable=SC1091
. ./.env.production.local
set +a
: "${PROD_DIRECT_URL:?PROD_DIRECT_URL manquante dans .env.production.local}"

CONTAINER="$(docker compose ps -q db)"
[ -n "$CONTAINER" ] || { echo "Base locale arrêtée : lancer pnpm db:up." >&2; exit 1; }

# Ordre compatible avec les clés étrangères.
TABLES="Technology Category Media SkillGroup Skill Project ProjectTechnology ProjectCategory Experience Education SiteSettings Resume"

docker exec -e TARGET="$PROD_DIRECT_URL" -e TABLES="$TABLES" -i "$CONTAINER" sh -c '
  set -e
  # Noms de tables avec majuscules : guillemets doubles obligatoires pour pg_dump.
  set --
  for table in $TABLES; do set -- "$@" "--table=public.\"$table\""; done
  existing=$(psql "$TARGET" -At -c "SELECT (SELECT count(*) FROM \"Project\") + (SELECT count(*) FROM \"SiteSettings\");")
  if [ "$existing" != "0" ]; then
    echo "La base de production contient déjà des contenus : copie annulée." >&2
    exit 1
  fi
  # Export dans un fichier, puis import : une erreur de pg_dump arrête tout avant toute écriture en production.
  pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --data-only --no-owner --no-privileges "$@" > /tmp/contenus.sql
  psql "$TARGET" -q -v ON_ERROR_STOP=1 --single-transaction -f /tmp/contenus.sql
  rm -f /tmp/contenus.sql
  echo "Copie terminée. Contenus en production :"
  psql "$TARGET" -At -c "
    SELECT '\''projets publiés : '\'' || count(*) FROM \"Project\" WHERE status = '\''PUBLISHED'\''
    UNION ALL SELECT '\''compétences : '\'' || count(*) FROM \"Skill\"
    UNION ALL SELECT '\''expériences : '\'' || count(*) FROM \"Experience\"
    UNION ALL SELECT '\''formations : '\'' || count(*) FROM \"Education\"
    UNION ALL SELECT '\''CV : '\'' || count(*) FROM \"Resume\"
    UNION ALL SELECT '\''messages : '\'' || count(*) FROM \"Message\";"
'
