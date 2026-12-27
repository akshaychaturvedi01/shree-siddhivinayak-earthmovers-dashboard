import { trustedOrigins } from './config.js';
import express from 'express';
import { db } from './db.js';
import { requireOwner } from './auth.js';

const router = express.Router();

router.use(requireOwner);

router.get('/', async (req, res, next) => {
  try {
    const result = await db.query(`
      SELECT id, machine_code, name, status,
             customer, site, phone,
             start_date::text, expected_return::text
      FROM fleet
      ORDER BY machine_code
    `);

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  const origins = trustedOrigins;

  if (!origins.includes(req.get('origin'))) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const {
    status, customer, site, phone,
    startDate, expectedReturn
  } = req.body || {};

  if (!/^[1-9][0-9]*$/.test(req.params.id) ||
      !['Available', 'Busy'].includes(status)) {
    return res.status(400).json({ error: 'Invalid details' });
  }

  const validText = value =>
    value == null ||
    (typeof value === 'string' && value.length <= 300);

  const validDate = value =>
    !value || (
      typeof value === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value
    );

  if (![customer, site, phone].every(validText) ||
      !validDate(startDate) ||
      !validDate(expectedReturn) ||
      (startDate && expectedReturn &&
       expectedReturn < startDate)) {
    return res.status(400).json({ error: 'Invalid details' });
  }

  try {
    const result = await db.query(
      `UPDATE fleet
       SET status = $1, customer = $2, site = $3,
           phone = $4, start_date = $5,
           expected_return = $6
       WHERE id = $7
       RETURNING *`,
      [
        status, customer || null, site || null,
        phone || null, startDate || null,
        expectedReturn || null, req.params.id
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Machine not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});


router.get('/:id/bookings', async (req, res, next) => {
  if (!/^[1-9][0-9]*$/.test(req.params.id)) {
    return res.status(400).json({ error: 'Invalid mixer ID' });
  }

  try {
    const result = await db.query(
      `SELECT id, customer, phone, site,
              start_date::text, expected_return::text,
              completed_at, created_at
       FROM fleet_bookings
       WHERE fleet_id = $1
       ORDER BY created_at DESC, id DESC`,
      [req.params.id]
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

export default router;
