#!/bin/bash

# Nexpert.app Daily Backup Script
# Run via cron: 0 2 * * * /var/www/nexpert/deploy/backup.sh

set -e

BACKUP_DIR="/var/backups/nexpert"
DATE=$(date +%Y-%m-%d_%H-%M-%S)
RETENTION_DAYS=7

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

# Backup PostgreSQL database
echo "Backing up PostgreSQL database..."
PGPASSWORD="YOUR_DB_PASSWORD" pg_dump -h localhost -U nexpert nexpert_db | gzip > "$BACKUP_DIR/db_$DATE.sql.gz"

# Backup uploaded files (if any)
if [ -d "/var/www/nexpert/uploads" ]; then
    echo "Backing up uploads..."
    tar -czf "$BACKUP_DIR/uploads_$DATE.tar.gz" -C /var/www/nexpert uploads
fi

# Backup environment files
echo "Backing up environment configuration..."
tar -czf "$BACKUP_DIR/env_$DATE.tar.gz" -C /var/www/nexpert api/.env

# Remove old backups
echo "Removing backups older than $RETENTION_DAYS days..."
find $BACKUP_DIR -name "*.gz" -mtime +$RETENTION_DAYS -delete

# Optional: Sync to Hetzner Storage Box or S3
# rclone sync $BACKUP_DIR remote:nexpert-backups

echo "Backup completed: $DATE"
