import express from "express";
import { query } from "../db.js";

const router = express.Router();

// GET all homeopathy medicines
router.get("/", async (req, res) => {
  try {
    const { search, symptom } = req.query;
    let sql = "SELECT * FROM ds_homeopathy_medicines WHERE is_active = 1";
    const params = [];

    if (search && search.trim()) {
      const like = `%${search.trim()}%`;
      sql += " AND (name LIKE ? OR symptoms LIKE ?)";
      params.push(like, like);
    }

    if (symptom && symptom.trim()) {
      const like = `%${symptom.trim().toLowerCase()}%`;
      sql += " AND LOWER(symptoms) LIKE ?";
      params.push(like);
    }

    sql += " ORDER BY name ASC";
    const rows = await query(sql, params);
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    console.error("HOMEOPATHY GET ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET single homeopathy medicine by id
router.get("/:id", async (req, res) => {
  try {
    const rows = await query(
      "SELECT * FROM ds_homeopathy_medicines WHERE id = ?",
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: "Medicine not found" });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create new homeopathy medicine
router.post("/", async (req, res) => {
  try {
    const { name, symptoms, potencies, dosage_notes, category } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Medicine name is required" });
    }
    if (!symptoms || !symptoms.trim()) {
      return res.status(400).json({ error: "At least one symptom is required" });
    }

    const result = await query(
      `INSERT INTO ds_homeopathy_medicines (name, symptoms, potencies, dosage_notes, category, user_id, created_at)
       VALUES (?, ?, ?, ?, ?, 1, NOW())`,
      [
        name.trim(),
        symptoms.trim(),
        potencies || null,
        dosage_notes || null,
        category || null,
      ]
    );

    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error("HOMEOPATHY POST ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// PUT update homeopathy medicine
router.put("/:id", async (req, res) => {
  try {
    const { name, symptoms, potencies, dosage_notes, category, is_active } = req.body;

    await query(
      `UPDATE ds_homeopathy_medicines
       SET name=?, symptoms=?, potencies=?, dosage_notes=?, category=?, is_active=?
       WHERE id=?`,
      [
        name?.trim(),
        symptoms?.trim(),
        potencies || null,
        dosage_notes || null,
        category || null,
        is_active !== undefined ? is_active : 1,
        req.params.id,
      ]
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE homeopathy medicine
router.delete("/:id", async (req, res) => {
  try {
    await query("DELETE FROM ds_homeopathy_medicines WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST bulk insert (for cloud pull / import)
router.post("/bulk", async (req, res) => {
  try {
    const { medicines } = req.body;
    if (!medicines || !Array.isArray(medicines) || medicines.length === 0) {
      return res.status(400).json({ error: "medicines array is required" });
    }

    let inserted = 0;
    for (const med of medicines) {
      if (!med.name || !med.symptoms) continue;
      await query(
        `INSERT INTO ds_homeopathy_medicines (name, symptoms, potencies, dosage_notes, category, user_id, created_at)
         VALUES (?, ?, ?, ?, ?, 1, NOW())`,
        [
          med.name.trim(),
          med.symptoms.trim(),
          med.potencies || null,
          med.dosage_notes || null,
          med.category || null,
        ]
      );
      inserted++;
    }

    res.json({ success: true, inserted });
  } catch (err) {
    console.error("HOMEOPATHY BULK ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET export all (for cloud push)
router.get("/export/all", async (req, res) => {
  try {
    const rows = await query(
      "SELECT name, symptoms, potencies, dosage_notes, category FROM ds_homeopathy_medicines WHERE is_active = 1 ORDER BY name"
    );
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
