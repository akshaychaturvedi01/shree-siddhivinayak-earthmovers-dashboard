import { readFile } from 'node:fs/promises';
import { db } from './db.js';

const client = await db.connect();
try {
  await client.query('BEGIN');
  await client.query('SELECT pg_advisory_xact_lock(742091)');
  await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TIMESTAMPTZ DEFAULT NOW())');
  const version = '001_initial';
  const applied = await client.query('SELECT version FROM schema_migrations WHERE version=$1', [version]);
  if (!applied.rows.length) {
    const sql = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
    await client.query(sql);
    await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [version]);
  }
  await client.query('COMMIT');
  console.log('Database schema is ready.');
} catch (error) {
  await client.query('ROLLBACK');
  console.error(error.message);
  process.exitCode = 1;
} finally {
  client.release();
  await db.end();
}
