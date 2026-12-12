#!/usr/bin/env bash
# Daily PostgreSQL + uploads backup. Cron: 0 2 * * * /opt/academy/deploy/backup.sh
set -euo pipefail
: "${DATABASE_URL:?set DATABASE_URL}"
DEST="${BACKUP_DIR:-/var/backups/academy}"; STAMP=$(date +%F)
mkdir -p "$DEST"
pg_dump --format=custom --no-owner "$DATABASE_URL" > "$DEST/db-$STAMP.dump"
tar -czf "$DEST/storage-$STAMP.tgz" -C "${STORAGE_PARENT:-/opt/academy/apps/api}" storage
find "$DEST" -type f -mtime +14 -delete     # keep 14 days locally; copy off-site as well
