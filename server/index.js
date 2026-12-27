import path from 'node:path';
import { fileURLToPath } from 'node:url';
import rateLimit from 'express-rate-limit';
import { trustedOrigins, production } from './config.js';
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { db } from './db.js';
import { setupAuth, requireOwner } from './auth.js';
import fleetRouter from './fleet.js';
import equipmentRouter from './equipment.js';
import projectsRouter from './projects.js';

const app = express();

if (process.env.TRUST_PROXY_HOPS) {
  const hops = Number(process.env.TRUST_PROXY_HOPS);
  if (!Number.isInteger(hops) || hops < 1) throw new Error('Invalid TRUST_PROXY_HOPS');
  app.set('trust proxy', hops);
}
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      imgSrc: ["'self'", 'data:', 'https:'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com']
    }
  }
}));
app.use(cors({
  origin: trustedOrigins,
  credentials: true
}));app.use('/api/projects', express.json({ limit: '2mb' }));
app.use(express.json({ limit: '32kb' }));
setupAuth(app);
app.use('/api/projects', projectsRouter);
app.use('/api/equipment', equipmentRouter);
app.use('/api/owner/fleet', fleetRouter);

app.get('/api/health', async (req, res) => {
  await db.query('SELECT 1');
  res.json({ status: 'Backend and database connected' });
});

app.post('/api/enquiries', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }), async (req, res) => {
  const { name, phone, equipment, location, message,
    projectType, startDate, duration, quantity } = req.body || {};
  const optionalText = value => value == null || (typeof value === 'string' && value.length <= 200);
  const validDate = value => !value || (typeof value === 'string' &&
    /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value);
  if (!optionalText(projectType) || !optionalText(duration) || !validDate(startDate) ||
      (quantity != null && quantity !== '' &&
       (!Number.isSafeInteger(Number(quantity)) || Number(quantity) < 1 || Number(quantity) > 10000))) {
    return res.status(400).json({ error: 'Invalid rental details' });
  }

  const required = [name, phone, equipment, location];

  if (required.some(value =>
    typeof value !== 'string' ||
    !value.trim() ||
    value.length > 300
  ) || (message != null &&
    (typeof message !== 'string' || message.length > 2000))) {
    return res.status(400).json({
      error: 'Please check your enquiry details'
    });
  }

  const result = await db.query(
    `INSERT INTO enquiries
     (customer_name, phone, equipment, location, message, project_type, start_date, duration, quantity)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id`,
    [name, phone, equipment, location, message || null, projectType || null, startDate || null, duration || null, quantity ? Number(quantity) : null]
  );

  res.status(201).json({
    message: 'Enquiry saved successfully',
    id: result.rows[0].id
  });
});

app.get('/api/owner/enquiries', requireOwner, async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT * FROM enquiries ORDER BY created_at DESC, id DESC'
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});
app.patch('/api/owner/enquiries/:id', requireOwner,
  async (req, res, next) => {
    const origins = trustedOrigins;

    if (!origins.includes(req.get('origin'))) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const { status } = req.body || {};
    const allowed = ['New', 'Contacted', 'Booked', 'Closed'];

    if (!allowed.includes(status) ||
        !/^[1-9]\d*$/.test(req.params.id)) {
      return res.status(400).json({ error: 'Invalid details' });
    }

    try {
      const result = await db.query(
        `UPDATE enquiries SET status = $1
         WHERE id = $2 RETURNING id, status`,
        [status, req.params.id]
      );

      if (!result.rows.length) {
        return res.status(404).json({ error: 'Enquiry not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      next(error);
    }
  }
);
if (production) {
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
  app.use(express.static(dist));
}

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status && err.status < 500 ? err.status : 500).json({ error: 'Request failed' });
});

const port = Number(process.env.PORT || 5001);
app.listen(port, process.env.HOST || (production ? '0.0.0.0' : '127.0.0.1'), () => {
  console.log('Backend running on port ' + port);
});
