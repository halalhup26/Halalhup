const express = require('express');
const { Pool } = require('pg');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json());
app.use(express.static(__dirname));
app.get('/admin-payouts.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-payouts.html'));
});
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
function requireAdmin(req, res, next) {
  
  const token =
    req.headers['x-admin-token'] ||
    req.headers['x-admin-key'] ||
    (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();

  const expectedKey = process.env.ADMIN_KEY;
  const expectedPass = process.env.ADMIN_PASSWORD;

  const isValid =
    (expectedKey && token === expectedKey) ||
    (expectedPass && token === expectedPass);

  if (!isValid) {
    return res.status(401).json({ error: 'Unauthorized: admin access required' });
  }
  next();
}

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'Halalhup' });
});

app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

app.get('/health/db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS db_time');
    res.json({ ok: true, dbTime: result.rows[0]?.db_time });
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
    const result = await pool.query('SELECT * FROM platform_settings WHERE id = 1');
    res.json({ ok: true, settings: result.rows[0] || null });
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

  if (Number.isNaN(buyer) || Number.isNaN(seller)) {
    return res.status(400).json({ ok: false, error: 'Invalid commission percentages' });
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

app.post('/api/orders', async (req, res) => {
  const buyerId = String(req.body.buyer_id || '');
  const sellerId = String(req.body.seller_id || '');
  const productId = String(req.body.product_id || '');
  const quantity = Number(req.body.quantity);

  if (
    !uuidRegex.test(buyerId) ||
    !uuidRegex.test(sellerId) ||
    !uuidRegex.test(productId) ||
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
    return res.status(400).json({ ok: false, error: 'Invalid request payload' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const prodRes = await client.query(
      'SELECT id, price FROM products WHERE id = $1',
      [productId]
    );

    if (prodRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ ok: false, error: 'Product not found' });
    }

    const settingsRes = await client.query(
      'SELECT buyer_commission_percent, seller_commission_percent FROM platform_settings WHERE id = 1'
    );

    const settings = settingsRes.rows[0] || {
      buyer_commission_percent: 3,
      seller_commission_percent: 3,
    };

    const unitPrice = Number(prodRes.rows[0].price);
    const subtotal = Number((unitPrice * quantity).toFixed(2));
    const buyerPercent = Number(settings.buyer_commission_percent);
    const sellerPercent = Number(settings.seller_commission_percent);

    const buyerFee = Number(((subtotal * buyerPercent) / 100).toFixed(2));
    const sellerFee = Number(((subtotal * sellerPercent) / 100).toFixed(2));
    const buyerTotal = Number((subtotal + buyerFee).toFixed(2));
    const sellerPayout = Number((subtotal - sellerFee).toFixed(2));
    const platformRevenue = Number((buyerFee + sellerFee).toFixed(2));

    const orderRes = await client.query(
      `INSERT INTO orders (
        buyer_id,
        seller_id,
        product_id,
        quantity,
        unit_price,
        subtotal,
        buyer_commission_rate,
        seller_commission_rate,
        buyer_commission_amount,
        seller_commission_amount,
        buyer_total,
        seller_payout,
        platform_revenue,
        total_amount,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'pending')
      RETURNING *`,
      [
        buyerId,
        sellerId,
        productId,
        quantity,
        unitPrice,
        subtotal,
        buyerPercent,
        sellerPercent,
        buyerFee,
        sellerFee,
        buyerTotal,
        sellerPayout,
        platformRevenue,
        buyerTotal,
      ]
    );

    await client.query('COMMIT');
    return res.status(201).json({ ok: true, order: orderRes.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    return res.status(500).json({ ok: false, error: err.message });
  } finally {
    client.release();
  }
});
app.post('/api/videos', async (req, res) => {
  const productId = String(req.body.product_id || '').trim();
  const sellerId = String(req.body.seller_id || '').trim();
  const videoUrl = String(req.body.video_url || '').trim();
  const thumbnailUrl = req.body.thumbnail_url ? String(req.body.thumbnail_url).trim() : null;
  const durationSeconds = Number(req.body.duration_seconds);

  if (!uuidRegex.test(productId) || !uuidRegex.test(sellerId)) {
    return res.status(400).json({
      ok: false,
      error: 'Invalid product_id or seller_id UUID format.',
    });
  }

  if (!videoUrl) {
    return res.status(400).json({
      ok: false,
      error: 'video_url is required.',
    });
  }

  if (!Number.isInteger(durationSeconds) || durationSeconds <= 0 || durationSeconds > 60) {
    return res.status(400).json({
      ok: false,
      error: 'Invalid payload. Video duration must be an integer between 1 and 60 seconds.',
    });
  }

  try {
    const prodCheck = await pool.query('SELECT id FROM products WHERE id = $1', [productId]);
    if (prodCheck.rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Product not found' });
    }

    const result = await pool.query(
      `INSERT INTO product_videos (
         product_id,
         seller_id,
         video_url,
         thumbnail_url,
         duration_seconds,
         moderation_status
       )
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [productId, sellerId, videoUrl, thumbnailUrl, durationSeconds]
    );

    return res.status(201).json({ ok: true, video: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});
app.get('/api/videos', async (req, res) => {
  const requestedStatus = String(req.query.status || 'approved');
  const adminKey = req.headers['x-admin-key'];

  if (requestedStatus !== 'approved') {
    if (!process.env.ADMIN_KEY || adminKey !== process.env.ADMIN_KEY) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }
  }

  if (!['pending', 'approved', 'rejected'].includes(requestedStatus)) {
    return res.status(400).json({ ok: false, error: 'Invalid status filter' });
  }

  try {
    const result = await pool.query(
      `SELECT * FROM product_videos
       WHERE moderation_status = $1
       ORDER BY created_at DESC`,
      [requestedStatus]
    );
    return res.json({ ok: true, videos: result.rows });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.patch('/api/videos/:id/moderate', async (req, res) => {
  const adminKey = req.headers['x-admin-key'];
  if (!process.env.ADMIN_KEY || adminKey !== process.env.ADMIN_KEY) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  const videoId = String(req.params.id || '');
  const status = String(req.body.moderation_status || '');
  const rejectionReason = req.body.rejection_reason ? String(req.body.rejection_reason).trim() : null;

  if (!uuidRegex.test(videoId) || !['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ ok: false, error: 'Invalid video id or status' });
  }

  try {
    const result = await pool.query(
      `UPDATE product_videos
       SET moderation_status = $1,
           rejection_reason = $2
       WHERE id = $3
       RETURNING *`,
      [status, status === 'rejected' ? rejectionReason : null, videoId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Video not found' });
    }

    return res.json({ ok: true, video: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});
const createAdminRoutes = require("./adminRoutes");
app.use("/api/admin", createAdminRoutes(pool));
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
