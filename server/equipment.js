import { trustedOrigins } from './config.js';
import express from 'express';
import { db } from './db.js';
import { requireOwner } from './auth.js';

const router = express.Router();

const columns = `
  id, name, category,
  description AS "desc",
  image_url AS image, tag
`;

router.get('/', async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT ' + columns + ' FROM equipment ORDER BY id'
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.use(requireOwner);

router.use((req, res, next) => {
  const origins = trustedOrigins;

  if (!origins.includes(req.get('origin'))) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  next();
});

function validItem(body) {
  return body &&
    typeof body.name === 'string' &&
    body.name.trim().length > 0 &&
    body.name.length <= 200 &&
    typeof body.category === 'string' &&
    body.category.trim().length > 0 &&
    body.category.length <= 200 &&
    ['desc', 'image', 'tag'].every(key =>
      body[key] == null ||
      (typeof body[key] === 'string' && body[key].length <= 2000)
    );
}

router.post('/', async (req, res, next) => {
  if (!validItem(req.body)) {
    return res.status(400).json({ error: 'Invalid equipment' });
  }

  const { name, category, desc, image, tag } = req.body;

  try {
    const result = await db.query(
      `INSERT INTO equipment
       (name, category, description, image_url, tag)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${columns}`,
      [name, category, desc || null, image || null, tag || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  if (!/^[1-9][0-9]*$/.test(req.params.id) ||
      !validItem(req.body)) {
    return res.status(400).json({ error: 'Invalid details' });
  }

  const { name, category, desc, image, tag } = req.body;

  try {
    const result = await db.query(
      `UPDATE equipment SET
       name = $1, category = $2, description = $3,
       image_url = $4, tag = $5
       WHERE id = $6 RETURNING ${columns}`,
      [name, category, desc || null, image || null,
       tag || null, req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  if (!/^[1-9][0-9]*$/.test(req.params.id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const result = await db.query(
      'DELETE FROM equipment WHERE id = $1 RETURNING id',
      [req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Not found' });
    }

    res.json({ message: 'Equipment deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
