import express from "express";
import { query } from "../db.js";

const router = express.Router();

// Batch insert - add multiple batches for a medicine
router.post("/batch", async (req, res) => {
  try {
    const {
      catalog_id,
      medicine_name,
      manufacturer_name,
      hsn_code,
      barcode,
      supplier_id,
      batches,
    } = req.body;

    if (!batches || !batches.length) {
      return res.status(400).json({ error: "At least one batch is required" });
    }

    const insertIds = [];
    for (const batch of batches) {
      const result = await query(
        `INSERT INTO ds_inventory
        (catalog_id, medicine_name, manufacturer_name, hsn_code, barcode, batch_no, purchase_price, selling_price, mrp, quantity, expiry_date, branch_id)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
        [
          catalog_id,
          medicine_name,
          manufacturer_name,
          batch.hsn_code || hsn_code || null,
          batch.barcode || barcode || null,
          batch.batch_no || null,
          batch.purchase_price || null,
          batch.selling_price || null,
          batch.mrp || null,
          batch.quantity || 0,
          batch.expiry_date || null,
          batch.branch_id || null,
        ]
      );
      insertIds.push(result.insertId);
    }

    res.json({
      success: true,
      ids: insertIds,
      count: insertIds.length,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Single insert (kept for backward compatibility)
router.post("/", async (req, res) => {
  try {
    const {
      catalog_id,
      medicine_name,
      manufacturer_name,
      hsn_code,
      barcode,
      batch_no,
      purchase_price,
      selling_price,
      mrp,
      quantity,
      expiry_date,
      branch_id,
    } = req.body;

    const result = await query(
      `
      INSERT INTO ds_inventory
      (
        catalog_id,
        medicine_name,
        manufacturer_name,
        hsn_code,
        barcode,
        batch_no,
        purchase_price,
        selling_price,
        mrp,
        quantity,
        expiry_date,
        branch_id
      )
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
      `,
      [
        catalog_id,
        medicine_name,
        manufacturer_name,
        hsn_code || null,
        barcode || null,
        batch_no,
        purchase_price,
        selling_price,
        mrp,
        quantity,
        expiry_date,
        branch_id || null,
      ]
    );

    res.json({
      success: true,
      id: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message,
    });
  }
});

router.get("/", async (req, res) => {
  try {
    const { branch_id } = req.query;
    let sql = "SELECT * FROM ds_inventory";
    const params = [];

    if (branch_id) {
      sql += " WHERE branch_id = ?";
      params.push(branch_id);
    }

    sql += " ORDER BY medicine_name";
    const result = await query(sql, params);

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message,
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await query("DELETE FROM ds_inventory WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ADJUST STOCK — increase or decrease quantity for an inventory item
router.post("/adjust", async (req, res) => {
  try {
    const { medicine_id, change, reason } = req.body;

    if (!medicine_id || change === undefined || change === null) {
      return res.status(400).json({ error: "medicine_id and change are required" });
    }

    const numChange = Number(change);
    if (isNaN(numChange)) {
      return res.status(400).json({ error: "change must be a number" });
    }

    // Get current quantity
    const rows = await query("SELECT id, quantity FROM ds_inventory WHERE id = ?", [medicine_id]);
    if (!rows.length) {
      return res.status(404).json({ error: "Inventory item not found" });
    }

    const currentQty = Number(rows[0].quantity) || 0;
    const newQty = currentQty + numChange;

    if (newQty < 0) {
      return res.status(400).json({
        error: `Insufficient stock. Current: ${currentQty}, adjustment: ${numChange}`,
        current: currentQty,
        requested: numChange,
      });
    }

    await query("UPDATE ds_inventory SET quantity = ? WHERE id = ?", [newQty, medicine_id]);

    res.json({
      success: true,
      id: Number(medicine_id),
      previous: currentQty,
      change: numChange,
      new_quantity: newQty,
      reason: reason || null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;