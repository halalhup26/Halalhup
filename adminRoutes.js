const express = require("express");

function requireAdmin(req, res, next) {
  const token =
    req.headers["x-admin-token"] ||
    req.headers["x-admin-key"] ||
    (req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();

  const expectedKey = process.env.ADMIN_KEY;
  const expectedPass = process.env.ADMIN_PASSWORD;

  const isValid =
    (expectedKey && token === expectedKey) ||
    (expectedPass && token === expectedPass);

  if (!isValid) {
    return res.status(401).json({ error: "Unauthorized: admin access required" });
  }
  next();
}

function createAdminRoutes(pool) {
  const router = express.Router();
  router.use(requireAdmin);

  router.get("/payouts", async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT
          sp.*,
          COALESCE(
            to_jsonb(s)->>'business_name',
            to_jsonb(s)->>'name',
            to_jsonb(s)->>'full_name',
            to_jsonb(s)->>'store_name',
            sp.seller_id::text
          ) AS seller_name
        FROM seller_payouts sp
        LEFT JOIN sellers s ON s.id = sp.seller_id
        ORDER BY sp.created_at DESC
      `);
      res.json({ ok: true, payouts: result.rows });
    } catch (err) {
      console.error("payouts error:", err);
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  router.get("/payouts-summary", async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT
          COALESCE(SUM(net_payout), 0) AS total_payouts,
          COALESCE(SUM(gross_amount), 0) AS total_gross,
          COALESCE(SUM(commission_deducted), 0) AS total_commission,
          COUNT(*) AS payout_count
        FROM seller_payouts
      `);
      res.json({ ok: true, summary: result.rows[0] });
    } catch (err) {
      console.error("payouts-summary error:", err);
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  router.post("/mark-paid", async (req, res) => {
    const { payoutId } = req.body;
    if (!payoutId) {
      return res.status(400).json({ ok: false, error: "payoutId is required" });
    }

    try {
      const result = await pool.query(
        `UPDATE seller_payouts
         SET status = 'paid', paid_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [payoutId]
      );
      if (result.rowCount === 0) {
        return res.status(404).json({ ok: false, error: "Payout not found" });
      }
      res.json({ ok: true, payout: result.rows[0] });
    } catch (err) {
      console.error("mark-paid error:", err);
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  return router;
}

module.exports = createAdminRoutes;
