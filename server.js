const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'Halalhup' });
});

app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

app.get('/health/db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ ok: true, dbTime: result.rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products');
    res.json({ ok: true, products: result.rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/settings', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM platform_settings');
    res.json({ ok: true, settings: result.rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.put('/api/settings', async (req, res) => {
  const adminKey = req.headers['x-admin-key'];
  if (!process.env.ADMIN_KEY || adminKey !== process.env.ADMIN_KEY) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  const buyer = Number(req.body.buyer_commission_percent);
  const seller = Number(req.body.seller_commission_percent);

  if (Number.isNaN(buyer) || Number.isNaN(seller) || buyer < 0 || seller < 0) {
    return res.status(400).json({ ok: false, error: 'Invalid commission values' });
  }

  try {
    const result = await pool.query(
      `UPDATE platform_settings
       SET buyer_commission_percent = $1,
           seller_commission_percent = $2,
           updated_at = NOW()
       WHERE id = 1
       RETURNING *`,
      [buyer, seller]
    );
    return res.json({ ok: true, settings: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
