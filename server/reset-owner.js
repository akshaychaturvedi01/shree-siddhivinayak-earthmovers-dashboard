import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import argon2 from 'argon2';
import { db } from './db.js';

let reader;
let client;
try {
  if (!process.stdin.isTTY) throw new Error('Run this command in your terminal.');
  const silent = new Writable({ write(_chunk, _encoding, done) { done(); } });
  reader = createInterface({ input: process.stdin, output: silent, terminal: true });

  process.stdout.write('New owner password (hidden): ');
  const password = await reader.question('');
  process.stdout.write('\nConfirm new password (hidden): ');
  const confirmation = await reader.question('');
  process.stdout.write('\n');
  reader.close();
  reader = null;

  if (password.length < 10 || password.length > 256) {
    throw new Error('Password must be 10 to 256 characters.');
  }
  if (password !== confirmation) throw new Error('Passwords did not match.');

  const hash = await argon2.hash(password);
  client = await db.connect();
  await client.query('BEGIN');
  const result = await client.query(
    'UPDATE owners SET password_hash = $1 WHERE username = $2 RETURNING id',
    [hash, 'owner']
  );
  if (!result.rows.length) throw new Error('Owner account not found.');

  const table = await client.query("SELECT to_regclass('public.session') AS name");
  if (table.rows[0].name) {
    await client.query(
      "DELETE FROM \"session\" WHERE sess->>'ownerId' = $1",
      [String(result.rows[0].id)]
    );
  }
  await client.query('COMMIT');
  console.log('Owner password reset. Existing owner sessions were signed out.');
} catch (error) {
  if (client) await client.query('ROLLBACK').catch(() => {});
  console.error(error.message);
  process.exitCode = 1;
} finally {
  reader?.close();
  client?.release();
  await db.end();
}
