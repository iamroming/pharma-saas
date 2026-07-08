import express from "express";
import { query } from "../db.js";

const router = express.Router();

router.get("/search", async (req, res) => {
  try {
    const q = req.query.q || "";

    const rows = await query(
      `
      SELECT
        id,
        medicine_name,
        manufacturer_name,
        mrp,
        composition_1,
        composition_2
      FROM ds_medicine_catalog
      WHERE medicine_name LIKE ?
      LIMIT 30
      `,
      [`%${q}%`]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const rows = await query(
      `
      SELECT *
      FROM ds_medicine_catalog
      WHERE id=?
      `,
      [req.params.id]
    );

    res.json(rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id/alternatives", async (req, res) => {
  try {
    const base = await query(
      `
      SELECT *
      FROM ds_medicine_catalog
      WHERE id=?
      `,
      [req.params.id]
    );

    if (!base.length) {
      return res.json([]);
    }

    const med = base[0];

    const rows = await query(
      `
      SELECT *
      FROM ds_medicine_catalog
      WHERE id<>?
      AND composition_1=?
      AND composition_2=?
      LIMIT 20
      `,
      [
        med.id,
        med.composition_1,
        med.composition_2
      ]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE new medicine in catalog
router.post("/", async (req, res) => {
  try {
    const { medicine_name, manufacturer_name, medicine_type, pack_size, composition_1, composition_2, mrp } = req.body;

    if (!medicine_name || !medicine_name.trim()) {
      return res.status(400).json({ error: "Medicine name is required" });
    }

    const result = await query(
      `INSERT INTO ds_medicine_catalog (medicine_name, manufacturer_name, medicine_type, pack_size, composition_1, composition_2, mrp)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       RETURNING id`,
      [
        medicine_name.trim(),
        manufacturer_name || null,
        medicine_type || null,
        pack_size || null,
        composition_1 || null,
        composition_2 || null,
        mrp ? Number(mrp) : null,
      ]
    );

    const id = result[0]?.id ?? result.insertId;
    res.status(201).json({
      id,
      medicine_name: medicine_name.trim(),
      manufacturer_name: manufacturer_name || null,
      mrp: mrp ? Number(mrp) : null,
      composition_1: composition_1 || null,
      composition_2: composition_2 || null,
    });
  } catch (err) {
    console.error("CREATE CATALOG ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;