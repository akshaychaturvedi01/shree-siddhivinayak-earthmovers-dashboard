import { trustedOrigins } from './config.js';
import express from 'express';
import argon2 from 'argon2';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import rateLimit from 'express-rate-limit';
import { db } from './db.js';

export function setupAuth(app) {
  if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing from .env');
  }

  const PgStore = connectPgSimple(session);

  app.use(session({
    name: 'earthmovers.sid',
    store: new PgStore({
      pool: db,
      createTableIfMissing: true
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 8 * 60 * 60 * 1000
    }
  }));

  const router = express.Router();
  const allowedOrigins = trustedOrigins;

  router.use((req, res, next) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
        !allowedOrigins.includes(req.get('origin'))) {
      return res.status(403).json({ error: 'Origin not allowed' });
    }
    next();
  });

  router.post('/login',
    rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }),
    async (req, res, next) => {
      try {
        const { username, password } = req.body || {};

        if (typeof username !== 'string' ||
            typeof password !== 'string' ||
            username.length > 100 || password.length > 256) {
          return res.status(400).json({ error: 'Invalid input' });
        }

        const result = await db.query(
          'SELECT id, password_hash FROM owners WHERE username = $1',
          [username]
        );

        const owner = result.rows[0];

        if (!owner || !(await argon2.verify(owner.password_hash, password))) {
          return res.status(401).json({ error: 'Invalid login' });
        }

        req.session.regenerate(err => {
          if (err) return next(err);

          req.session.ownerId = owner.id;
          req.session.save(err => {
            if (err) return next(err);
            res.json({ message: 'Login successful' });
          });
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/me', (req, res) => {
    if (!req.session.ownerId) {
      return res.status(401).json({ error: 'Login required' });
    }
    res.json({ authenticated: true });
  });

  router.post('/logout', (req, res, next) => {
    req.session.destroy(err => {
      if (err) return next(err);
      res.clearCookie('earthmovers.sid', { path: '/' });
      res.json({ message: 'Logged out' });
    });
  });

  app.use('/api/auth', router);
}

export function requireOwner(req, res, next) {
  if (!req.session?.ownerId) {
    return res.status(401).json({ error: 'Login required' });
  }
  next();
}
