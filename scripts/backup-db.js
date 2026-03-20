#!/usr/bin/env node
/**
 * Database Backup Script
 *
 * Dumps the PostgreSQL database to a timestamped .sql file.
 * Uses pg_dump via DATABASE_URL from environment.
 *
 * Usage:
 *   node scripts/backup-db.js
 *
 * Output:
 *   backups/backup-2026-03-20T14-30-00.sql
 *
 * Automating on Railway:
 *   Railway doesn't have built-in cron, but you can:
 *
 *   Option A — Railway Cron Service (recommended):
 *     1. Create a new service in your Railway project
 *     2. Set it to the same repo, same DATABASE_URL
 *     3. Set start command: node scripts/backup-db.js
 *     4. Set schedule under Settings > Cron: "0 3 * * *" (daily at 3am UTC)
 *     5. The service runs, dumps, and exits
 *
 *   Option B — GitHub Actions cron:
 *     1. Create .github/workflows/backup.yml
 *     2. Use schedule: cron: '0 3 * * *'
 *     3. Run: pg_dump $DATABASE_URL > backup.sql
 *     4. Upload artifact or push to S3
 *
 *   Option C — Railway built-in backups:
 *     Railway Pro plan includes automatic daily backups.
 *     Go to your PostgreSQL plugin > Settings > Backups.
 *     This is the simplest option if you're on Pro.
 */

require('dotenv').config();
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('ERROR: DATABASE_URL environment variable is not set.');
  console.error('Set it in your .env file or Railway environment.');
  process.exit(1);
}

// Create backups directory
const backupDir = path.join(__dirname, '..', 'backups');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

// Generate timestamped filename
const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const filename = `backup-${timestamp}.sql`;
const filepath = path.join(backupDir, filename);

console.log(`Starting database backup...`);
console.log(`Output: ${filepath}`);

try {
  execSync(`pg_dump "${DATABASE_URL}" --no-owner --no-privileges > "${filepath}"`, {
    stdio: ['pipe', 'pipe', 'inherit'],
  });

  const stats = fs.statSync(filepath);
  const sizeMB = (stats.size / 1024 / 1024).toFixed(2);

  console.log(`Backup complete: ${filename} (${sizeMB} MB)`);

  // Clean up old backups — keep last 7
  const backups = fs.readdirSync(backupDir)
    .filter(f => f.startsWith('backup-') && f.endsWith('.sql'))
    .sort()
    .reverse();

  if (backups.length > 7) {
    const toDelete = backups.slice(7);
    for (const old of toDelete) {
      fs.unlinkSync(path.join(backupDir, old));
      console.log(`Deleted old backup: ${old}`);
    }
  }
} catch (err) {
  console.error('Backup failed:', err.message);
  // Clean up partial file
  if (fs.existsSync(filepath)) {
    fs.unlinkSync(filepath);
  }
  process.exit(1);
}
