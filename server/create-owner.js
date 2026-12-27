import argon2 from 'argon2';
import { db } from './db.js';

try {
  const password = process.env.OWNER_PASSWORD;

  if (!password || password.length < 10) {
    throw new Error('Password must have at least 10 characters.');
  }

  const hash = await argon2.hash(password);

  await db.query(
    'INSERT INTO owners (username, password_hash) VALUES ($1, $2)',
    ['owner', hash]
  );

  console.log('Owner account created successfully');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
