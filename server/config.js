import 'dotenv/config';

export const production = process.env.NODE_ENV === 'production';
const configuredOrigin = process.env.PUBLIC_ORIGIN || process.env.RENDER_EXTERNAL_URL;

if (production) {
  if (!configuredOrigin || new URL(configuredOrigin).protocol !== 'https:') {
    throw new Error('Set PUBLIC_ORIGIN to the public HTTPS website address.');
  }
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 characters.');
  }
}

export const trustedOrigins = production
  ? [new URL(configuredOrigin).origin]
  : ['http://localhost:5173', 'http://localhost:5174'];
