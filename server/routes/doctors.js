import express from "express";
import { query } from "../db.js";

const router = express.Router();

// GET ALL DOCTORS (with optional branch filter)
router.get("/", async (req, res) => {
  try {
    const { branch_id, search } = req.query;
    let sql = `
      SELECT d.*, b.name as branch_name
      FROM ds_doctors d
      LEFT JOIN ds_branches b ON d.branch_id = b.id
      WHERE d.is_active = 1
    `;
    const params = [];

    if (branch_id) {
      sql += " AND d.branch_id = ?";
      params.push(branch_id);
    }

    if (search) {
      sql += " AND (d.first_name LIKE ? OR d.last_name LIKE ? OR d.specialization LIKE ?)";
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    sql += " ORDER BY d.first_name, d.last_name";

    const rows = await query(sql, params);
    res.json(rows);
  } catch (e) {
    console.error("GET DOCTORS ERROR:", e);
    res.status(500).json({ success: false, error: e.message });
  }
});

// GET DOCTOR BY ID
router.get("/:id", async (req, res) => {
  try {
    const rows = await query(
      `SELECT d.*, b.name as branch_name
       FROM ds_doctors d
       LEFT JOIN ds_branches b ON d.branch_id = b.id
       WHERE d.id = ?`,
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: "Doctor not found" });
    }
    res.json(rows[0]);
  } catch (e) {
    console.error("GET DOCTOR ERROR:", e);
    res.status(500).json({ success: false, error: e.message });
  }
});

// CREATE DOCTOR
router.post("/", async (req, res) => {
  try {
    const {
      branch_id,
      first_name,
      last_name,
      specialization,
      qualification,
      phone,
      email,
      address,
      registration_number,
      consultation_fee,
    } = req.body;

    if (!branch_id || !first_name) {
      return res.status(400).json({
        success: false,
        message: "Branch ID and first name are required",
      });
    }

    // Block doctor creation for trial plan only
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
            error: 'Doctor management is not available on the trial plan. Please upgrade.',
            code: 'FEATURE_NOT_AVAILABLE',
          });
        }
      }
    } catch (e) {
      console.warn("Doctor limit check skipped:", e.message);
    }

    const result = await query(
      `INSERT INTO ds_doctors
      (branch_id, first_name, last_name, specialization, qualification, phone, email, address, registration_number, consultation_fee)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [branch_id, first_name, last_name, specialization, qualification, phone, email, address, registration_number, consultation_fee || 0]
    );

    res.json({ success: true, insertId: result.insertId });
  } catch (e) {
    console.error("INSERT DOCTOR ERROR:", e);
    res.status(500).json({ success: false, error: e.message });
  }
});

// UPDATE DOCTOR
router.put("/:id", async (req, res) => {
  try {
    const {
      branch_id,
      first_name,
      last_name,
      specialization,
      qualification,
      phone,
      email,
      address,
      registration_number,
      consultation_fee,
      is_active,
    } = req.body;

    await query(
      `UPDATE ds_doctors
       SET branch_id=?, first_name=?, last_name=?, specialization=?, qualification=?,
           phone=?, email=?, address=?, registration_number=?, consultation_fee=?, is_active=?
       WHERE id=?`,
      [branch_id, first_name, last_name, specialization, qualification, phone, email, address, registration_number, consultation_fee, is_active, req.params.id]
    );

    res.json({ success: true });
  } catch (e) {
    console.error("UPDATE DOCTOR ERROR:", e);
    res.status(500).json({ success: false, error: e.message });
  }
});

// DELETE DOCTOR (soft delete)
router.delete("/:id", async (req, res) => {
  try {
    await query("UPDATE ds_doctors SET is_active = 0 WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    console.error("DELETE DOCTOR ERROR:", e);
    res.status(500).json({ success: false, error: e.message });
  }
});

// ===========================
// DOCTOR-PHARMACY ASSOCIATIONS
// ===========================

// GET PHARMACIES FOR A DOCTOR
router.get("/:id/pharmacies", async (req, res) => {
  try {
    const rows = await query(
      `SELECT dp.*, b.name as branch_name, b.code as branch_code
       FROM ds_doctor_pharmacy dp
       JOIN ds_branches b ON dp.branch_id = b.id
       WHERE dp.doctor_id = ?`,
      [req.params.id]
    );
    res.json(rows);
  } catch (e) {
    console.error("GET DOCTOR PHARMACIES ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// ASSOCIATE DOCTOR WITH PHARMACY/BRANCH
router.post("/:id/pharmacies", async (req, res) => {
  try {
    const { branch_id, is_primary, commission_rate, notes } = req.body;
    const doctor_id = req.params.id;

    if (!branch_id) {
      return res.status(400).json({ error: "Branch ID is required" });
    }

    const result = await query(
      `INSERT INTO ds_doctor_pharmacy (doctor_id, branch_id, is_primary, commission_rate, notes)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (doctor_id, branch_id) DO UPDATE SET is_primary=EXCLUDED.is_primary, commission_rate=EXCLUDED.commission_rate, notes=EXCLUDED.notes`,
      [doctor_id, branch_id, is_primary || false, commission_rate || 0, notes]
    );

    res.json({ success: true, insertId: result.insertId });
  } catch (e) {
    console.error("ASSOCIATE DOCTOR ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// REMOVE DOCTOR FROM PHARMACY
router.delete("/:id/pharmacies/:branchId", async (req, res) => {
  try {
    await query(
      "DELETE FROM ds_doctor_pharmacy WHERE doctor_id = ? AND branch_id = ?",
      [req.params.id, req.params.branchId]
    );
    res.json({ success: true });
  } catch (e) {
    console.error("REMOVE DOCTOR PHARMACY ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// ===========================
// PRESCRIPTIONS
// ===========================

// CREATE PRESCRIPTION
router.post("/prescriptions", async (req, res) => {
  try {
    const { doctor_id, branch_id, patient_name, patient_phone, notes, items } = req.body;

    if (!doctor_id || !branch_id) {
      return res.status(400).json({ error: "Doctor ID and Branch ID are required" });
    }

    const result = await query(
      `INSERT INTO ds_prescriptions (doctor_id, branch_id, patient_name, patient_phone, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [doctor_id, branch_id, patient_name, patient_phone, notes]
    );

    const prescriptionId = result.insertId;

    if (items && items.length > 0) {
      for (const item of items) {
        await query(
          `INSERT INTO ds_prescription_items (prescription_id, medicine_name, dosage, duration, quantity)
           VALUES (?, ?, ?, ?, ?)`,
          [prescriptionId, item.medicine_name, item.dosage, item.duration, item.quantity || 1]
        );
      }
    }

    res.json({ success: true, insertId: prescriptionId });
  } catch (e) {
    console.error("CREATE PRESCRIPTION ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// GET PRESCRIPTIONS (with optional filters)
router.get("/prescriptions", async (req, res) => {
  try {
    const { doctor_id, branch_id, status } = req.query;
    let sql = `
      SELECT p.*, d.first_name as doctor_name, d.last_name as doctor_last_name, b.name as branch_name
      FROM ds_prescriptions p
      JOIN ds_doctors d ON p.doctor_id = d.id
      JOIN ds_branches b ON p.branch_id = b.id
      WHERE 1=1
    `;
    const params = [];

    if (doctor_id) {
      sql += " AND p.doctor_id = ?";
      params.push(doctor_id);
    }
    if (branch_id) {
      sql += " AND p.branch_id = ?";
      params.push(branch_id);
    }
    if (status) {
      sql += " AND p.status = ?";
      params.push(status);
    }

    sql += " ORDER BY p.created_at DESC";

    const rows = await query(sql, params);

    // Get items for each prescription
    for (const row of rows) {
      row.items = await query(
        "SELECT * FROM ds_prescription_items WHERE prescription_id = ?",
        [row.id]
      );
    }

    res.json(rows);
  } catch (e) {
    console.error("GET PRESCRIPTIONS ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// GET DOCTORS BY BRANCH
router.get("/branch/:branchId", async (req, res) => {
  try {
    const rows = await query(
      `SELECT * FROM ds_doctors 
       WHERE branch_id = ? AND is_active = 1
       ORDER BY first_name, last_name`,
      [req.params.branchId]
    );
    res.json(rows);
  } catch (e) {
    console.error("GET DOCTORS BY BRANCH ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;
