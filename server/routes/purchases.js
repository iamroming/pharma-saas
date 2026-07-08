import express from "express";
import { query } from "../db.js";

const router = express.Router();

// GET ALL PURCHASES (with pagination, search, supplier join)
router.get("/", async (req, res) => {
  try {
    const { page = 1, pageSize = 20, search } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);

    let where = "WHERE 1=1";
    const params = [];

    if (search) {
      where += " AND (s.name LIKE ? OR p.id = ?)";
      const like = `%${search}%`;
      params.push(like, search);
    }

    const countRes = await query(
      `SELECT COUNT(*) AS total FROM ds_purchases p
       LEFT JOIN ds_suppliers s ON p.supplier_id = s.id
       ${where}`,
      params
    );
    const total = Number(countRes[0]?.total) || 0;

    const rows = await query(
      `SELECT p.*, s.name AS supplier_name
       FROM ds_purchases p
       LEFT JOIN ds_suppliers s ON p.supplier_id = s.id
       ${where}
       ORDER BY p.date_of_joining DESC
       LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), offset]
    );

    // Attach purchase items
    for (const row of rows) {
      row.purchase_items = await query(
        "SELECT * FROM ds_purchase_items WHERE purchase_id = ?",
        [row.id]
      );
    }

    res.json({ data: rows, total });
  } catch (e) {
    console.error("GET PURCHASES ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// CREATE PURCHASE (with items + inventory update)
router.post("/", async (req, res) => {
  try {
    const { supplier_id, total, items, note } = req.body;

    // Check daily purchase limit for trial
    try {
      const subRows = await query(
        `SELECT s.plan_id, s.status
         FROM ds_subscriptions s
         WHERE s.pharmacy_id = 1
         ORDER BY s.id DESC LIMIT 1`
      );
      if (subRows.length) {
        const { plan_id, status } = subRows[0];
        if (status === 'trialing' && plan_id === 'trial') {
          const countRes = await query(
            `SELECT COUNT(*) AS total FROM ds_purchases WHERE date_of_joining::date = CURRENT_DATE`
          );
          const todayCount = Number(countRes[0]?.total) || 0;
          if (todayCount >= 10) {
            return res.status(403).json({
              error: 'Daily purchase limit reached for trial (10/day). Please upgrade your plan.',
              code: 'DAILY_PURCHASE_LIMIT_REACHED',
              current: todayCount,
              limit: 10,
            });
          }
        }
      }
    } catch (e) {
      console.warn("Purchase limit check skipped:", e.message);
    }

    const result = await query(
      `INSERT INTO ds_purchases (supplier_id, total, date, note, user_id)
       VALUES (?, ?, CURRENT_DATE, ?, ?)`,
      [supplier_id || null, total || 0, note || null, 1]
    );

    const purchaseId = result.insertId;

    if (items && items.length > 0) {
      for (const item of items) {
        await query(
          `INSERT INTO ds_purchase_items (purchase_id, medicine_id, medicine_name, quantity, price)
           VALUES (?, ?, ?, ?, ?)`,
          [purchaseId, item.medicine_id || null, item.medicine_name || null, item.quantity, item.price]
        );

        // Update inventory stock if medicine_id is provided
        if (item.medicine_id) {
          await query(
            `UPDATE ds_inventory SET quantity = quantity + ? WHERE id = ?`,
            [item.quantity, item.medicine_id]
          );
        }
      }
    }

    res.json({ success: true, id: purchaseId });
  } catch (e) {
    console.error("CREATE PURCHASE ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// DELETE PURCHASE
router.delete("/:id", async (req, res) => {
  try {
    // Optionally reverse inventory changes
    const items = await query(
      "SELECT * FROM ds_purchase_items WHERE purchase_id = ?",
      [req.params.id]
    );
    for (const item of items) {
      if (item.medicine_id) {
        await query(
          "UPDATE ds_inventory SET quantity = GREATEST(0, quantity - ?) WHERE id = ?",
          [item.quantity, item.medicine_id]
        );
      }
    }

    await query("DELETE FROM ds_purchase_items WHERE purchase_id = ?", [req.params.id]);
    await query("DELETE FROM ds_purchases WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    console.error("DELETE PURCHASE ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;
