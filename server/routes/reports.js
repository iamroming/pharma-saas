import express from "express";
import { query } from "../db.js";

const router = express.Router();

// SALES TREND — total sales per day for a date range
router.get("/sales-trend", async (req, res) => {
  try {
    const { start, end } = req.query;
    let sql = `
      SELECT DATE(date_of_joining) AS date, COALESCE(SUM(grand_total), 0) AS grand_total
      FROM ds_invoice
      WHERE 1=1
    `;
    const params = [];
    if (start) { sql += " AND date_of_joining >= ?"; params.push(start); }
    if (end) { sql += " AND date_of_joining <= ?"; params.push(end); }
    sql += " GROUP BY DATE(date_of_joining) ORDER BY date";

    const rows = await query(sql, params);
    res.json({ data: rows });
  } catch (e) {
    console.error("SALES TREND ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// CATEGORY SALES — revenue by medicine category
router.get("/category-sales", async (req, res) => {
  try {
    const rows = await query(`
      SELECT mc.name, COALESCE(SUM(ii.price * ii.quantity), 0) AS revenue
      FROM ds_medicine_category mc
      LEFT JOIN ds_medicines m ON m.category = mc.id
      LEFT JOIN ds_invoice_items ii ON ii.medicine_id = m.id
      LEFT JOIN ds_invoice i ON i.id = ii.invoice_id
      GROUP BY mc.id, mc.name
      ORDER BY revenue DESC
    `);
    res.json({ data: rows });
  } catch (e) {
    console.error("CATEGORY SALES ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// TOP MEDICINES — best-selling medicines by quantity
router.get("/top-medicines", async (req, res) => {
  try {
    const rows = await query(`
      SELECT m.name, SUM(ii.quantity) AS qty, SUM(ii.price * ii.quantity) AS revenue
      FROM ds_invoice_items ii
      JOIN ds_medicines m ON m.id = ii.medicine_id
      GROUP BY m.id, m.name
      ORDER BY qty DESC
      LIMIT 10
    `);
    res.json({ data: rows });
  } catch (e) {
    console.error("TOP MEDICINES ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// MONTHLY SUMMARY — sales, purchases, expenses per month
router.get("/monthly-summary", async (req, res) => {
  try {
    const months = Number(req.query.months) || 6;

    const sales = await query(`
      SELECT TO_CHAR(date_of_joining, 'YYYY-MM') AS month,
             COALESCE(SUM(grand_total), 0) AS sales
      FROM ds_invoice
      WHERE date_of_joining >= CURRENT_DATE - (? || ' months')::INTERVAL
      GROUP BY month ORDER BY month
    `, [months]);

    const purchases = await query(`
      SELECT TO_CHAR(date_of_joining, 'YYYY-MM') AS month,
             COALESCE(SUM(total), 0) AS purchases
      FROM ds_purchases
      WHERE date_of_joining >= CURRENT_DATE - (? || ' months')::INTERVAL
      GROUP BY month ORDER BY month
    `, [months]);

    const expenses = await query(`
      SELECT TO_CHAR(date_of_joining, 'YYYY-MM') AS month,
             COALESCE(SUM(amount), 0) AS expenses
      FROM ds_expenses
      WHERE date_of_joining >= CURRENT_DATE - (? || ' months')::INTERVAL
      GROUP BY month ORDER BY month
    `, [months]);

    // Merge into unified monthly array
    const monthMap = {};
    for (const s of sales) {
      monthMap[s.month] = { name: s.month, sales: Number(s.sales), purchases: 0, expenses: 0 };
    }
    for (const p of purchases) {
      if (!monthMap[p.month]) monthMap[p.month] = { name: p.month, sales: 0, purchases: 0, expenses: 0 };
      monthMap[p.month].purchases = Number(p.purchases);
    }
    for (const e of expenses) {
      if (!monthMap[e.month]) monthMap[e.month] = { name: e.month, sales: 0, purchases: 0, expenses: 0 };
      monthMap[e.month].expenses = Number(e.expenses);
    }

    const data = Object.values(monthMap).sort((a, b) => a.name.localeCompare(b.name));
    res.json({ data });
  } catch (e) {
    console.error("MONTHLY SUMMARY ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;
