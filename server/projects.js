import { trustedOrigins } from './config.js';
import express from 'express';
import { db } from './db.js';
import { requireOwner } from './auth.js';

const router = express.Router();
const columns = 'id, title, place, description AS "desc", image_url AS image';

function validImage(image) {
  if (typeof image !== 'string') return false;
  const prefix = 'data:image/jpeg;base64,';
  if (image.startsWith(prefix)) {
    if (image.length > 1400000) return false;
    const encoded = image.slice(prefix.length);
    const bytes = Buffer.from(encoded, 'base64');
    return bytes.length >= 4 &&
      bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 &&
      bytes.toString('base64') === encoded;
  }
  if (image.length > 2000) return false;
  try {
    const url = new URL(image);
    return ['https:', 'http:'].includes(url.protocol);
  } catch {
    return false;
  }
}

function validProject(body) {
  return body && typeof body.title === 'string' &&
    body.title.trim().length > 0 && body.title.length <= 200 &&
    (body.place == null || (typeof body.place === 'string' && body.place.length <= 300)) &&
    (body.desc == null || (typeof body.desc === 'string' && body.desc.length <= 2000)) &&
    validImage(body.image);
}

router.get('/', async (req, res, next) => {
  try {
    const result = await db.query('SELECT ' + columns + ' FROM projects ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) { next(error); }
});

router.use(requireOwner);
router.use((req, res, next) => {
  if (!trustedOrigins.includes(req.get('origin'))) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
});

router.post('/', async (req, res, next) => {
  if (!validProject(req.body)) return res.status(400).json({ error: 'Invalid project or photo' });
  const { title, place, desc, image } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO projects (title, place, description, image_url) VALUES ($1,$2,$3,$4) RETURNING ' + columns,
      [title.trim(), place || null, desc || null, image]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  if (!/^[1-9][0-9]*$/.test(req.params.id) || !validProject(req.body)) {
    return res.status(400).json({ error: 'Invalid project or photo' });
  }
  const { title, place, desc, image } = req.body;
  try {
    const result = await db.query(
      'UPDATE projects SET title=$1, place=$2, description=$3, image_url=$4 WHERE id=$5 RETURNING ' + columns,
      [title.trim(), place || null, desc || null, image, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Project not found' });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  if (!/^[1-9][0-9]*$/.test(req.params.id)) return res.status(400).json({ error: 'Invalid ID' });
  try {
    const result = await db.query('DELETE FROM projects WHERE id=$1 RETURNING id', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Project not found' });
    res.json({ message: 'Project deleted' });
  } catch (error) { next(error); }
});

export default router;
