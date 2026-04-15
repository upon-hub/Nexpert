#!/bin/bash

# nexpert.co.nz Daily Backup Script
# Run via cron: 0 2 * * * /var/www/nexpert/deploy/backup.sh
# SECURITY: Do NOT put real DB password in this file. Use .pgpass or env from secret manager.
# Backup directory must be root-only: chmod 700 /var/backups/nexpert; chown root:root /var/backups/nexpert

set -e

BACKUP_DIR="/var/backups/nexpert"
DATE=$(date +%Y-%m-%d_%H-%M-%S)
RETENTION_DAYS=7

# Create backup directory if it doesn't exist (run as root or ensure restrictive permissions)
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR" 2>/dev/null || true

# Backup PostgreSQL database (use PGPASSWORD from env or .pgpass; never commit real password here)
echo "Backing up PostgreSQL database..."
PGPASSWORD="${PGPASSWORD:?Set PGPASSWORD in environment or use .pgpass}" pg_dump -h localhost -U nexpert nexpert_db | gzip > "$BACKUP_DIR/db_$DATE.sql.gz"

# Backup uploaded files (PII-bearing: ensure backup dir is restricted; consider encrypting or using object storage with SSE)
if [ -d "/var/www/nexpert/uploads" ]; then
    echo "Backing up uploads..."
    tar -czf "$BACKUP_DIR/uploads_$DATE.tar.gz" -C /var/www/nexpert uploads
fi

# Do NOT backup .env to plain tarballs (contains secrets). Prefer a secrets manager and document restore steps.
# If you must backup env, encrypt the archive: e.g. gpg -c env_$DATE.tar.gz (prompt for passphrase)
# echo "Skipping .env backup; use secrets manager or encrypted backup if required."

# Remove old backups
echo "Removing backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -name "*.gz" -mtime +$RETENTION_DAYS -delete

# Optional: Sync to Hetzner Storage Box or S3 (use server-side encryption)
# rclone sync $BACKUP_DIR remote:nexpert-backups

echo "Backup completed: $DATE"
