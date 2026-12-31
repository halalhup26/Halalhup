const express = require("express");

module.exports = (pool) => {
  const router = express.Router();

  router.post("/api/admin/orders/:id/mark-paid", async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const orderRes = await client.query(
        "SELECT * FROM orders WHERE id = $1 FOR UPDATE",
        [id]
      );

      if (orderRes.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ ok: false, error: "Order not found" });
      }

      const order = orderRes.rows[0];
      const baseAmount = Number(order.total_amount ?? order.amount ?? 0);

      if (!Number.isFinite(baseAmount) || baseAmount <= 0) {
        await client.query("ROLLBACK");
        return res.status(400).json({ ok: false, error: "Invalid order amount" });
      }

      const buyerFee = Number((baseAmount * 0.03).toFixed(2));
      const sellerFee = Number((baseAmount * 0.03).toFixed(2));
      const totalCommission = Number((buyerFee + sellerFee).toFixed(2));
      const sellerPayout = Number((baseAmount - sellerFee).toFixed(2));

      const updatedOrderRes = await client.query(
        `UPDATE orders
         SET status = 'paid',
             paid_at = COALESCE(paid_at, NOW()),
             buyer_fee = $2,
             seller_fee = $3,
             commission_total = $4,
             seller_payout = $5
         WHERE id = $1
         RETURNING *`,
        [id, buyerFee, sellerFee, totalCommission, sellerPayout]
      );

      await client.query("COMMIT");

      return res.json({
        ok: true,
        order: updatedOrderRes.rows[0],
        breakdown: {
          base_amount: baseAmount,
          buyer_fee_3pct: buyerFee,
          seller_fee_3pct: sellerFee,
          total_commission_6pct: totalCommission,
          seller_payout_97pct: sellerPayout,
        },
      });
    } catch (err) {
      await client.query("ROLLBACK");
      return res.status(500).json({ ok: false, error: err.message });
    } finally {
      client.release();
    }
  });

  return router;
};
