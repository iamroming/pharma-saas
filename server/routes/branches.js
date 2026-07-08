import express from "express";
import { query } from "../db.js";

const router = express.Router();

// GET ALL BRANCHES
router.get("/", async (req, res) => {
  try {
    const rows = await query(
      "SELECT * FROM ds_branches ORDER BY name"
    );
    res.json(rows);
  } catch (e) {
    console.error("GET BRANCHES ERROR:", e);
    res.status(500).json({ success: false, error: e.message });
  }
});

// GET BRANCH BY ID
router.get("/:id", async (req, res) => {
  try {
    const rows = await query(
      "SELECT * FROM ds_branches WHERE id = ?",
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: "Branch not found" });
    }
    res.json(rows[0]);
  } catch (e) {
    console.error("GET BRANCH ERROR:", e);
    res.status(500).json({ success: false, error: e.message });
  }
});

// CREATE BRANCH
router.post("/", async (req, res) => {
  try {
    const { name, code, address, city, state, phone, email, manager_name } = req.body;

    if (!name || !code) {
      return res.status(400).json({
        success: false,
        message: "Branch name and code are required",
      });
    }

    // Block branch creation for pro plan if limit reached
    try {
      const subRows = await query(
        `SELECT s.plan_id, s.status
         FROM ds_subscriptions s
         WHERE s.pharmacy_id = 1
         ORDER BY s.id DESC LIMIT 1`
      );
      if (subRows.length) {
        const { plan_id, status } = subRows[0];
        if (plan_id === 'pro') {
          const countRes = await query(`SELECT COUNT(*) AS total FROM ds_branches`);
          const currentCount = Number(countRes[0]?.total) || 0;
          if (currentCount >= 3) {
            return res.status(403).json({
              error: 'Pro plan allows maximum 3 branches. Please upgrade to add more.',
              code: 'BRANCH_LIMIT_REACHED',
              current: currentCount,
              limit: 3,
            });
          }
        }
      }
    } catch (e) {
      console.warn("Branch limit check skipped:", e.message);
    }

    const result = await query(
      `INSERT INTO ds_branches (name, code, address, city, state, phone, email, manager_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, code, address, city, state, phone, email, manager_name]
    );

    res.json({ success: true, insertId: result.insertId });
  } catch (e) {
    console.error("INSERT BRANCH ERROR:", e);
    if (e.code === '23505') {
      return res.status(400).json({ success: false, message: "Branch code already exists" });
    }
    res.status(500).json({ success: false, error: e.message });
  }
});

// UPDATE BRANCH
router.put("/:id", async (req, res) => {
  try {
    const { name, code, address, city, state, phone, email, manager_name, is_active } = req.body;

    await query(
      `UPDATE ds_branches 
       SET name=?, code=?, address=?, city=?, state=?, phone=?, email=?, manager_name=?, is_active=?
       WHERE id=?`,
      [name, code, address, city, state, phone, email, manager_name, is_active, req.params.id]
    );

    res.json({ success: true });
  } catch (e) {
    console.error("UPDATE BRANCH ERROR:", e);
    res.status(500).json({ success: false, error: e.message });
  }
});

// DELETE BRANCH
router.delete("/:id", async (req, res) => {
  try {
    await query("DELETE FROM ds_branches WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    console.error("DELETE BRANCH ERROR:", e);
    res.status(500).json({ success: false, error: e.message });
  }
});

// GET BRANCH STATS
router.get("/:id/stats", async (req, res) => {
  try {
    const branchId = req.params.id;

    const medicines = await query(
      "SELECT COUNT(*) total FROM ds_inventory WHERE branch_id = ?",
      [branchId]
    );

    const customers = await query(
      "SELECT COUNT(*) total FROM ds_customers WHERE branch_id = ?",
      [branchId]
    );

    const doctors = await query(
      "SELECT COUNT(*) total FROM ds_doctors WHERE branch_id = ?",
      [branchId]
    );

    const sales = await query(
      "SELECT COUNT(*) total FROM ds_invoice WHERE branch_id = ?",
      [branchId]
    );

    res.json({
      medicines: medicines[0].total,
      customers: customers[0].total,
      doctors: doctors[0].total,
      sales: sales[0].total,
    });
  } catch (e) {
    console.error("BRANCH STATS ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;
