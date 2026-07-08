import express from "express";
import { query } from "../db.js";

const router = express.Router();

// GET ACCOUNTING OVERVIEW (income + expenses + sales revenue)
router.get("/", async (req, res) => {
  try {
    const income = await query("SELECT * FROM ds_income ORDER BY date_of_joining DESC");
    const expenses = await query("SELECT * FROM ds_expenses ORDER BY date_of_joining DESC");
    const sales = await query(
      "SELECT grand_total, date_of_joining AS created_at FROM ds_invoice ORDER BY date_of_joining DESC"
    );
    res.json({ data: { income, expenses, sales } });
  } catch (e) {
    console.error("GET ACCOUNTING ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// CREATE INCOME
router.post("/income", async (req, res) => {
  try {
    const { title, amount } = req.body;
    if (!title || amount === undefined) {
      return res.status(400).json({ error: "title and amount are required" });
    }
    const result = await query(
      "INSERT INTO ds_income (title, amount, date, user_id) VALUES (?, ?, CURRENT_DATE, ?)",
      [title, amount, 1]
    );
    res.json({ success: true, id: result.insertId });
  } catch (e) {
    console.error("CREATE INCOME ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// CREATE EXPENSE
router.post("/expense", async (req, res) => {
  try {
    const { title, amount } = req.body;
    if (!title || amount === undefined) {
      return res.status(400).json({ error: "title and amount are required" });
    }
    const result = await query(
      "INSERT INTO ds_expenses (expense_type_id, amount, description, user_id, date_of_joining) VALUES (1, ?, ?, ?, NOW())",
      [amount, title, 1]
    );
    res.json({ success: true, id: result.insertId });
  } catch (e) {
    console.error("CREATE EXPENSE ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// DELETE INCOME
router.delete("/income/:id", async (req, res) => {
  try {
    await query("DELETE FROM ds_income WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    console.error("DELETE INCOME ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// DELETE EXPENSE
router.delete("/expense/:id", async (req, res) => {
  try {
    await query("DELETE FROM ds_expenses WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    console.error("DELETE EXPENSE ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;
