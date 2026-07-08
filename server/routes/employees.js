import express from "express";
import { query } from "../db.js";

const router = express.Router();

// GET ALL EMPLOYEES + SALARY PAYMENTS
router.get("/", async (req, res) => {
  try {
    const employees = await query("SELECT * FROM ds_employees ORDER BY name");
    const payments = await query(
      `SELECT sp.*, e.name AS employee_name
       FROM ds_salary_payments sp
       LEFT JOIN ds_employees e ON sp.employee_id = e.id
       ORDER BY sp.date_of_joining DESC`
    );
    res.json({ data: { employees, payments } });
  } catch (e) {
    console.error("GET EMPLOYEES ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// CREATE EMPLOYEE
router.post("/", async (req, res) => {
  try {
    const { name, role, salary } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }

    // Block employee creation for trial plan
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
          return res.status(403).json({
            error: 'Employee management is not available on the trial plan. Please upgrade.',
            code: 'FEATURE_NOT_AVAILABLE',
          });
        }
        // Pro plan: max 20 employees
        if (plan_id === 'pro') {
          const countRes = await query(`SELECT COUNT(*) AS total FROM ds_employees`);
          const currentCount = Number(countRes[0]?.total) || 0;
          if (currentCount >= 20) {
            return res.status(403).json({
              error: 'Pro plan allows maximum 20 employees. Please manage existing employees.',
              code: 'EMPLOYEE_LIMIT_REACHED',
              current: currentCount,
              limit: 20,
            });
          }
        }
      }
    } catch (e) {
      console.warn("Employee limit check skipped:", e.message);
    }

    const result = await query(
      "INSERT INTO ds_employees (name, role, salary) VALUES (?, ?, ?)",
      [name, role || null, salary || 0]
    );
    res.json({ success: true, id: result.insertId });
  } catch (e) {
    console.error("CREATE EMPLOYEE ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// UPDATE EMPLOYEE
router.put("/:id", async (req, res) => {
  try {
    const { name, role, salary } = req.body;
    await query(
      "UPDATE ds_employees SET name=?, role=?, salary=? WHERE id=?",
      [name, role || null, salary || 0, req.params.id]
    );
    res.json({ success: true });
  } catch (e) {
    console.error("UPDATE EMPLOYEE ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// DELETE EMPLOYEE
router.delete("/:id", async (req, res) => {
  try {
    await query("DELETE FROM ds_salary_payments WHERE employee_id = ?", [req.params.id]);
    await query("DELETE FROM ds_employees WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    console.error("DELETE EMPLOYEE ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// RECORD SALARY PAYMENT
router.post("/salary_payments", async (req, res) => {
  try {
    const { employee_id, amount, month } = req.body;
    if (!employee_id || !amount || !month) {
      return res.status(400).json({ error: "employee_id, amount, and month are required" });
    }
    const result = await query(
      "INSERT INTO ds_salary_payments (employee_id, amount, month) VALUES (?, ?, ?)",
      [employee_id, amount, month]
    );
    res.json({ success: true, id: result.insertId });
  } catch (e) {
    console.error("CREATE SALARY PAYMENT ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;
