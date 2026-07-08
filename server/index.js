import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { query } from "./db.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

import authRoutes from "./routes/auth.js";
import catalogRoutes from "./routes/catalog.js";
import inventoryRoutes from "./routes/inventory.js";
import branchRoutes from "./routes/branches.js";
import doctorRoutes from "./routes/doctors.js";
import purchaseRoutes from "./routes/purchases.js";
import employeeRoutes from "./routes/employees.js";
import accountingRoutes from "./routes/accounting.js";
import reportRoutes from "./routes/reports.js";
import inviteRoutes from "./routes/invites.js";
import homeopathyRoutes from "./routes/homeopathy.js";

app.use("/api/auth", authRoutes);
app.use("/api/catalog", catalogRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/branches", branchRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/accounting", accountingRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/invites", inviteRoutes);
app.use("/api/homeopathy", homeopathyRoutes);

const PORT = process.env.PORT || 5000;

(async () => {
  // All table creation is handled by supabase_schema_v2.sql
  // Only runtime data updates needed:

  // Ensure trial plan is free and has correct settings
  try {
    await query(
      `UPDATE ds_plans SET price_monthly=0, price_yearly=0, max_invoices_per_month=999999 WHERE id='trial'`
    );
    console.log("Trial plan updated: free, 3-day trial, 30 orders/day limit enforced in code");
  } catch (e) {
    console.warn("Trial plan update warning:", e.message);
  }

  // Ensure plan features are correct
  try {
    await query(
      `UPDATE ds_plans SET features='Dashboard,Medicines,Inventory,POS Billing,Customers,Suppliers,Sales,Purchases,Branches,Reports' WHERE id='trial'`
    );
    await query(
      `UPDATE ds_plans SET features='Dashboard,Medicines,Inventory,POS Billing,Customers,Suppliers,Sales,Purchases,Branches,Doctors,Accounting,Employees,Reports,Settings' WHERE id='basic'`
    );
    await query(
      `UPDATE ds_plans SET features='Dashboard,Medicines,Inventory,POS Billing,Customers,Suppliers,Sales,Purchases,Branches,Doctors,Accounting,Employees,Reports,Settings' WHERE id='pro'`
    );
    console.log("Plan features verified");
  } catch (e) {
    console.warn("Plan features update warning:", e.message);
  }

  // Strip unwanted marketing text from plan features in DB
  try {
    const UNWANTED = ['WhatsApp Invoices', 'Cancel or Downgrade Anytime', 'AI Smart-Return Dashboard'];
    for (const text of UNWANTED) {
      await query(
        `UPDATE ds_plans SET features = REPLACE(features, ?, '') WHERE features LIKE ?`,
        [text, `%${text}%`]
      );
    }
    // Clean up leftover commas/duplicates
    await query(
      `UPDATE ds_plans SET features = TRIM(BOTH ',' FROM TRIM(features)) WHERE features LIKE ',%' OR features LIKE '%,'`
    );
    await query(
      `UPDATE ds_plans SET features = TRIM(REPLACE(REPLACE(features, ',,', ','), ' , ', ',')) WHERE features LIKE '%,,%'`
    );
    console.log("Plan features cleaned of unwanted text");
  } catch (e) {
    console.warn("Plan features cleanup warning:", e.message);
  }

  app.listen(PORT, () => {
    console.log(`API running on ${PORT}`);
  });

  // Subscription auto-expiration: check every 60 minutes
  setInterval(async () => {
    try {
      const result = await query(
        `UPDATE ds_subscriptions SET status='expired'
         WHERE status IN ('active','trialing')
         AND current_period_end < NOW()`
      );
      if (result.affectedRows > 0) {
        console.log(`Subscription auto-expiration: ${result.affectedRows} subscription(s) expired`);
      }
    } catch (e) {
      console.warn("Subscription expiration check failed:", e.message);
    }
  }, 60 * 60 * 1000); // every 60 minutes
})();

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});


// app.post("/api/categories", (req, res) => {
//     console.log("CATEGORY ROUTE HIT");
//     res.json({
//       success: true,
//       test: true
//     });
//   });

/* ===========================
   CATEGORY
=========================== */

// GET ALL CATEGORIES
app.get("/api/categories", async (req, res) => {
    try {
      const rows = await query(
        "SELECT * FROM ds_medicine_category ORDER BY id DESC"
      );
  
      res.json({ data: rows });
    } catch (e) {
      console.error("GET CATEGORY ERROR:", e);
  
      res.status(500).json({
        success: false,
        error: e.message,
      });
    }
  });
  
  // CREATE CATEGORY
  app.post("/api/categories", async (req, res) => {
    try {
      const { name } = req.body;
  
      if (!name) {
        return res.status(400).json({
          success: false,
          message: "Category name is required",
        });
      }
  
      const result = await query(
        "INSERT INTO ds_medicine_category (name, date_of_joining) VALUES (?, NOW())",
        [name]
      );
  
      res.json({
        success: true,
        insertId: result.insertId,
      });
    } catch (e) {
      console.error("INSERT CATEGORY ERROR:", e);
  
      res.status(500).json({
        success: false,
        error: e.message,
      });
    }
  });
  
  // UPDATE CATEGORY
  app.put("/api/categories/:id", async (req, res) => {
    try {
      const { name } = req.body;
      const { id } = req.params;
  
      await query(
        "UPDATE ds_medicine_category SET name=? WHERE id=?",
        [name, id]
      );
  
      res.json({
        success: true,
      });
    } catch (e) {
      console.error("UPDATE CATEGORY ERROR:", e);
  
      res.status(500).json({
        success: false,
        error: e.message,
      });
    }
  });
  
  // DELETE CATEGORY
  app.delete("/api/categories/:id", async (req, res) => {
    try {
      const { id } = req.params;
  
      await query(
        "DELETE FROM ds_medicine_category WHERE id=?",
        [id]
      );
  
      res.json({
        success: true,
      });
    } catch (e) {
      console.error("DELETE CATEGORY ERROR:", e);
  
      res.status(500).json({
        success: false,
        error: e.message,
      });
    }
  });

app.get("/api/catalog/:id/alternatives", async (req,res)=>{

 const base = await query(
 `
 SELECT *
 FROM ds_medicine_catalog
 WHERE id=?
 `,
 [req.params.id]
 );

 if(!base.length)
   return res.json([]);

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
});

/* ===========================
   MEDICINES
=========================== */

app.get("/api/medicines", async (req, res) => {
  try {
    const { branch_id } = req.query;
    let sql = "SELECT * FROM ds_medicines";
    const params = [];

    if (branch_id) {
      sql += " WHERE branch_id = ?";
      params.push(branch_id);
    }

    sql += " ORDER BY id DESC";
    const rows = await query(sql, params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/medicines/search", async (req, res) => {
  try {
    const { term } = req.query;
    if (!term || !term.trim()) {
      return res.json({ data: [] });
    }
    const like = `%${term.trim()}%`;
    const rows = await query(
      `SELECT
        i.id,
        i.medicine_name AS name,
        NULL AS generic_name,
        i.batch_no AS batch_number,
        NULL AS barcode,
        i.purchase_price,
        i.selling_price,
        0 AS tax,
        i.quantity,
        i.expiry_date,
        NULL AS description,
        i.created_at
      FROM ds_inventory i
      WHERE i.medicine_name LIKE ?
      ORDER BY i.medicine_name
      LIMIT 20`,
      [like]
    );
    if (rows.length > 0) {
      return res.json({ data: rows });
    }
    const dsRows = await query(
      `SELECT
        d.id,
        d.name,
        d.generic AS generic_name,
        NULL AS batch_number,
        NULL AS barcode,
        NULL AS purchase_price,
        NULL AS selling_price,
        d.tax,
        0 AS quantity,
        NULL AS expiry_date,
        d.note AS description,
        d.date_of_joining AS created_at
      FROM ds_medicines d
      WHERE d.name LIKE ? OR d.generic LIKE ?
      ORDER BY d.name
      LIMIT 20`,
      [like, like]
    );
    res.json({ data: dsRows });
  } catch (e) {
    console.error("MEDICINE SEARCH ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/medicines", async (req, res) => {
  try {
    const {
      name,
      company,
      generic,
      medicine_group,
      category,
      storebox,
      minlevel,
      reorderlevel,
      unit,
      unitpacking,
      tax,
      note,
    } = req.body;

    const result = await query(
      `INSERT INTO ds_medicines
      (
        name,company,generic,medicine_group,
        category,storebox,minlevel,reorderlevel,
        unit,unitpacking,tax,note,user_id,date_of_joining
      )
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,NOW())`,
      [
        name,
        company,
        generic,
        medicine_group,
        category,
        storebox,
        minlevel,
        reorderlevel,
        unit,
        unitpacking,
        tax,
        note,
      ]
    );

    res.json({ success: true, result });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* ===========================
   SALES
=========================== */

app.post("/api/sales/checkout", async (req, res) => {
  try {
    const { customer_id, total, discount, tax, grand_total, items, branch_id, doctor_id } = req.body;

    // Check subscription status and invoice limit
    try {
      const subRows = await query(
        `SELECT s.plan_id, s.status, p.max_invoices_per_month
         FROM ds_subscriptions s
         JOIN ds_plans p ON s.plan_id = p.id
         WHERE s.pharmacy_id = 1
         ORDER BY s.id DESC LIMIT 1`
      );
      if (subRows.length) {
        const { plan_id, status, max_invoices_per_month } = subRows[0];
        // Block checkout if no active subscription
        if (status !== 'active' && status !== 'trialing') {
          return res.status(403).json({
            error: 'Subscription is ' + status + '. Please renew to continue.',
            code: 'SUBSCRIPTION_EXPIRED',
          });
        }

        // Trial plan: enforce 30 orders per day limit
        if (status === 'trialing' && plan_id === 'trial') {
          const dailyCountRes = await query(
            `SELECT COUNT(*) AS total FROM ds_invoice WHERE date_of_joining::date = CURRENT_DATE`
          );
          const todayCount = Number(dailyCountRes[0]?.total) || 0;
          if (todayCount >= 30) {
            return res.status(403).json({
              error: 'Daily order limit reached for trial (30/day). Please upgrade your plan.',
              code: 'DAILY_LIMIT_REACHED',
              current: todayCount,
              limit: 30,
            });
          }
        }

        // Check monthly invoice limit for non-trial, non-enterprise plans
        if (plan_id !== 'enterprise' && plan_id !== 'trial') {
          const countRes = await query(
            `SELECT COUNT(*) AS total FROM ds_invoice
             WHERE EXTRACT(MONTH FROM date_of_joining) = EXTRACT(MONTH FROM NOW()) AND EXTRACT(YEAR FROM date_of_joining) = EXTRACT(YEAR FROM NOW())`
          );
          const currentCount = Number(countRes[0]?.total) || 0;
          if (currentCount >= max_invoices_per_month) {
            return res.status(403).json({
              error: `Invoice limit reached for ${plan_id} plan (${max_invoices_per_month}/month). Please upgrade your plan.`,
              code: 'INVOICE_LIMIT_REACHED',
              current: currentCount,
              limit: max_invoices_per_month,
            });
          }
        }
      } else {
        // No subscription at all — block checkout
        return res.status(403).json({
          error: 'No active subscription. Please subscribe to continue.',
          code: 'SUBSCRIPTION_EXPIRED',
        });
      }
    } catch (e) {
      // If subscription tables don't exist, proceed without limit check
      console.warn("Subscription check skipped:", e.message);
    }

    console.log("CHECKOUT payload:", JSON.stringify({ customer_id, total, discount, tax, grand_total, itemCount: items?.length, branch_id, doctor_id }));

    // Insert invoice directly
    const result = await query(
      `INSERT INTO ds_invoice (name, customer_id, total, discount, tax, grand_total, branch_id, doctor_id, date_of_joining)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      ['Walk-in', customer_id || null, total || 0, discount || 0, tax || 0, grand_total || 0, branch_id || null, doctor_id || null]
    );

    const saleId = result.insertId;
    console.log("CHECKOUT sale created:", saleId);

    if (items && items.length > 0) {
      for (const item of items) {
        const medId = Number(item.medicine_id);
        await query(
          `INSERT INTO ds_invoice_items
          (invoice_id, medicine_id, quantity, price)
          VALUES (?, ?, ?, ?)`,
          [saleId, medId, item.quantity, item.price]
        );
        await query(
          `UPDATE ds_inventory SET quantity = quantity - ? WHERE id = ? AND quantity >= ?`,
          [item.quantity, medId, item.quantity]
        ).catch(() => {});
      }
    }

    res.json({ data: { id: String(saleId) } });
  } catch (e) {
    console.error("CHECKOUT ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/sales", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 20;
    const search = req.query.search || "";
    const date = req.query.date || "";
    const branch_id = req.query.branch_id || "";
    const offset = (page - 1) * pageSize;

    const cols = await query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'ds_invoice' ORDER BY ordinal_position`
    );
    const colNames = cols.map(c => c.column_name);
    const selectCols = colNames.map(c => {
      if (c === 'date_of_joining') return `i."date_of_joining" AS created_at`;
      return `i."${c}"`;
    }).join(', ');

    const itemsTable = await query(
      `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ds_invoice_items') AS exists`
    );
    const hasItemsTable = itemsTable[0]?.exists;

    const conditions = [];
    const params = [];

    if (search.trim()) {
      const searchCols = colNames.filter(c => ['name', 'id'].includes(c));
      if (searchCols.length) {
        conditions.push(`(${searchCols.map(c => `i."${c}" LIKE ?`).join(' OR ')})`);
        searchCols.forEach(() => params.push(`%${search.trim()}%`));
      }
    }

    if (date.trim()) {
      conditions.push(`DATE(i.date_of_joining) = ?`);
      params.push(date.trim());
    }

    if (branch_id && colNames.includes('branch_id')) {
      conditions.push(`i."branch_id" = ?`);
      params.push(branch_id);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await query(
      `SELECT COUNT(*) AS total FROM ds_invoice i ${where}`,
      params
    );
    const total = Number(countRes[0]?.total) || 0;

    const rows = await query(
      `SELECT ${selectCols} FROM ds_invoice i ${where} ORDER BY i.id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), Number(offset)]
    );

    for (const row of rows) {
      row.customers = null;
      if (row.customer_id && colNames.includes('customer_id')) {
        try {
          const cust = await query(
            `SELECT id, CONCAT(COALESCE(firstname,''), ' ', COALESCE(lastname,'')) AS name, mobile AS phone, email, address
             FROM ds_customers WHERE id = ?`,
            [row.customer_id]
          );
          row.customers = cust[0] || null;
        } catch {}
      }
      if (hasItemsTable) {
        try {
          row.sale_items = await query(
            `SELECT * FROM ds_invoice_items WHERE invoice_id = ?`,
            [row.id]
          );
        } catch {
          row.sale_items = [];
        }
      } else {
        row.sale_items = [];
      }
    }

    console.log("SALES LIST:", rows.length, "rows,", total, "total");
    res.json({ data: rows, total });
  } catch (e) {
    console.error("SALES LIST ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

/* ===========================
   SUPPLIERS
=========================== */

app.get("/api/suppliers", async (req, res) => {
  try {
    const { branch_id, search, page = 1, pageSize = 50 } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    let where = "WHERE 1=1";
    const params = [];

    if (branch_id) { where += " AND branch_id = ?"; params.push(branch_id); }
    if (search) {
      where += " AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)";
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    const countRes = await query(`SELECT COUNT(*) AS total FROM ds_suppliers ${where}`, params);
    const total = Number(countRes[0]?.total) || 0;

    const rows = await query(
      `SELECT *, name AS company_name FROM ds_suppliers ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), offset]
    );
    res.json({ data: rows, total });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/suppliers", async (req, res) => {
  try {
    // Support both field name styles
    const name = req.body.company_name || req.body.name;
    const contact_person = req.body.contact_person || null;
    const email = req.body.email || '';
    const phone = req.body.phone || '';
    const address = req.body.address || '';
    const branch_id = req.body.branch_id || null;

    const result = await query(
      `INSERT INTO ds_suppliers (name, email, phone, address, user_id, date_of_joining, branch_id)
       VALUES (?, ?, ?, ?, 1, NOW(), ?)
       RETURNING id`,
      [name, email, phone, address, branch_id]
    );
    const id = result[0]?.id ?? result.insertId;
    res.json({ id, company_name: name, name, email, phone, address, branch_id, contact_person });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/suppliers/:id", async (req, res) => {
  try {
    const name = req.body.company_name || req.body.name;
    const email = req.body.email || '';
    const phone = req.body.phone || '';
    const address = req.body.address || '';
    const branch_id = req.body.branch_id || null;

    await query(
      "UPDATE ds_suppliers SET name=?, email=?, phone=?, address=?, branch_id=? WHERE id=?",
      [name, email, phone, address, branch_id, req.params.id]
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/suppliers/:id", async (req, res) => {
  try {
    await query("DELETE FROM ds_suppliers WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* ===========================
   CUSTOMERS
=========================== */

app.get("/api/customers", async (req, res) => {
  try {
    const { branch_id, search, page = 1, pageSize = 50 } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    let where = "WHERE 1=1";
    const params = [];

    if (branch_id) { where += " AND branch_id = ?"; params.push(branch_id); }
    if (search) {
      where += " AND (firstname LIKE ? OR lastname LIKE ? OR mobile LIKE ? OR email LIKE ?)";
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }

    const countRes = await query(`SELECT COUNT(*) AS total FROM ds_customers ${where}`, params);
    const total = Number(countRes[0]?.total) || 0;

    const rows = await query(
      `SELECT id, CONCAT(firstname, ' ', lastname) AS name, mobile AS phone, email, address, date_of_joining AS created_at, branch_id
       FROM ds_customers ${where}
       ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), offset]
    );
    res.json({ data: rows, total });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/customers/search", async (req, res) => {
  try {
    const { term } = req.query;
    if (!term || !term.trim()) {
      return res.json({ data: [] });
    }
    const like = `%${term.trim()}%`;
    const rows = await query(
      `SELECT
        id,
        CONCAT(firstname, ' ', lastname) AS name,
        mobile AS phone,
        email,
        address,
        date_of_joining AS created_at
      FROM ds_customers
      WHERE firstname LIKE ? OR lastname LIKE ? OR mobile LIKE ? OR email LIKE ?
      ORDER BY firstname
      LIMIT 20`,
      [like, like, like, like]
    );
    res.json({ data: rows });
  } catch (e) {
    console.error("CUSTOMER SEARCH ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/customers", async (req, res) => {
  try {
    // Support both { name, phone, email, address } and { firstname, lastname, mobile, ... }
    let firstname, lastname, mobile;
    if (req.body.name) {
      const parts = req.body.name.split(' ');
      firstname = parts[0] || '';
      lastname = parts.slice(1).join(' ') || '';
    } else {
      firstname = req.body.firstname || '';
      lastname = req.body.lastname || '';
    }
    mobile = req.body.phone || req.body.mobile || '';
    const email = req.body.email || '';
    const address = req.body.address || '';
    const gender = req.body.gender || '';
    const branch_id = req.body.branch_id || null;

    const result = await query(
      `INSERT INTO ds_customers
      (firstname, lastname, email, mobile, address, gender, user_id, date_of_joining, branch_id)
      VALUES (?, ?, ?, ?, ?, ?, 1, NOW(), ?)`,
      [firstname, lastname, email, mobile, address, gender, branch_id]
    );
    res.json({ success: true, id: result.insertId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/customers/:id", async (req, res) => {
  try {
    let firstname, lastname, mobile;
    if (req.body.name) {
      const parts = req.body.name.split(' ');
      firstname = parts[0] || '';
      lastname = parts.slice(1).join(' ') || '';
    } else {
      firstname = req.body.firstname || '';
      lastname = req.body.lastname || '';
    }
    mobile = req.body.phone || req.body.mobile || '';
    const email = req.body.email || '';
    const address = req.body.address || '';

    await query(
      "UPDATE ds_customers SET firstname=?, lastname=?, email=?, mobile=?, address=? WHERE id=?",
      [firstname, lastname, email, mobile, address, req.params.id]
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/customers/:id", async (req, res) => {
  try {
    await query("DELETE FROM ds_customers WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
/* ===========================
   SETTINGS
=========================== */



app.get("/api/settings", async (req, res) => {
  try {
    const rows = await query(
      "SELECT * FROM ds_settings LIMIT 1"
    );

    if (!rows.length) {
      return res.json({
        id: null,
        business_name: "",
        phone: "",
        address: "",
        currency: "INR",
        tax_rate: 0,
        logo: null,
        receipt_settings: null
      });
    }

    const row = rows[0];
    if (row.receipt_settings && typeof row.receipt_settings === 'string') {
      try { row.receipt_settings = JSON.parse(row.receipt_settings); } catch {}
    }
    res.json(row);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});

app.put("/api/settings", async (req, res) => {
  try {
    const {
      business_name = null,
      phone = null,
      address = null,
      currency = null,
      tax_rate = null,
      logo = null,
      receipt_settings = null
    } = req.body;

    const receiptSettingsJson = receipt_settings ? JSON.stringify(receipt_settings) : null;

    const rows = await query(
      "SELECT id FROM ds_settings LIMIT 1"
    );

    if (!rows.length) {
      await query(
        `
        INSERT INTO ds_settings
        (
          business_name,
          phone,
          address,
          currency,
          tax_rate,
          logo,
          receipt_settings
        )
        VALUES (?,?,?,?,?,?,?)
        `,
        [
          business_name,
          phone,
          address,
          currency,
          tax_rate,
          logo,
          receiptSettingsJson
        ]
      );
    } else {
      await query(
        `
        UPDATE ds_settings
        SET
          business_name=?,
          phone=?,
          address=?,
          currency=?,
          tax_rate=?,
          logo=?,
          receipt_settings=?
        WHERE id=?
        `,
        [
          business_name,
          phone,
          address,
          currency,
          tax_rate,
          logo,
          receiptSettingsJson,
          rows[0].id
        ]
      );
    }

    res.json({
      success: true
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});



app.get("/api/profiles/:uid", async (req, res) => {
  try {
    const { uid } = req.params;

    const rows = await query(
      "SELECT u.*, b.name AS branch_name FROM ds_user_auth u LEFT JOIN ds_branches b ON u.branch_id = b.id WHERE u.supabase_uid = ?",
      [uid]
    );

    if (!rows.length) {
      const result = await query(
        "INSERT INTO ds_user_auth (supabase_uid, full_name, email, role, date_of_joining) VALUES (?, '', '', 'staff', NOW())",
        [uid]
      );
      const created = await query("SELECT * FROM ds_user_auth WHERE id = ?", [result.insertId]);
      return res.json(created[0]);
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message
    });
  }
});

// GET ALL PROFILES (for settings user list)
app.get("/api/profiles", async (req, res) => {
  try {
    const rows = await query(
      "SELECT id, full_name, email, role FROM ds_user_auth ORDER BY id"
    );
    res.json({ data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// UPDATE USER ROLE
app.put("/api/profiles/:userId", async (req, res) => {
  try {
    const { role } = req.body;
    await query("UPDATE ds_user_auth SET role = ? WHERE supabase_uid = ?", [role, req.params.userId]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// SETTINGS — update by ID
app.put("/api/settings/:id", async (req, res) => {
  try {
    const { business_name, currency, tax_rate, logo, phone, address, receipt_settings } = req.body;
    const receiptSettingsJson = receipt_settings ? JSON.stringify(receipt_settings) : null;
    await query(
      `UPDATE ds_settings SET business_name=?, currency=?, tax_rate=?, logo=?, phone=?, address=?, receipt_settings=? WHERE id=?`,
      [business_name, currency, tax_rate, logo, phone || null, address || null, receiptSettingsJson, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
/* ===========================
   DASHBOARD
=========================== */

app.get("/api/dashboard", async (req, res) => {
  try {
    const { branch_id } = req.query;
    let branchFilter = "";
    const branchParams = [];

    if (branch_id) {
      branchFilter = " WHERE branch_id = ?";
      branchParams.push(branch_id);
    }

    const customers = await query(
      branch_id
        ? "SELECT COUNT(*) total FROM ds_customers WHERE branch_id = ?"
        : "SELECT COUNT(*) total FROM ds_customers",
      branchParams
    );

    const medicines = await query(
      branch_id
        ? "SELECT COUNT(*) total FROM ds_medicines WHERE branch_id = ?"
        : "SELECT COUNT(*) total FROM ds_medicines",
      branchParams
    );

    const suppliers = await query(
      branch_id
        ? "SELECT COUNT(*) total FROM ds_suppliers WHERE branch_id = ?"
        : "SELECT COUNT(*) total FROM ds_suppliers",
      branchParams
    );

    const invoices = await query(
      branch_id
        ? "SELECT COUNT(*) total FROM ds_invoice WHERE branch_id = ?"
        : "SELECT COUNT(*) total FROM ds_invoice",
      branchParams
    );

    res.json({
      customers: customers[0].total,
      medicines: medicines[0].total,
      suppliers: suppliers[0].total,
      invoices: invoices[0].total,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* ===========================
   SUBSCRIPTION
=========================== */

// GET all plans
app.get("/api/plans", async (req, res) => {
  try {
    const rows = await query("SELECT * FROM ds_plans WHERE is_active = true ORDER BY price_monthly ASC");
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET current subscription (pharmacy_id=1 for now)
app.get("/api/subscription", async (req, res) => {
  try {
    const rows = await query(
      `SELECT s.*, p.name as plan_name, p.price_monthly, p.price_yearly,
              p.max_users, p.max_medicines, p.max_invoices_per_month, p.features
       FROM ds_subscriptions s
       JOIN ds_plans p ON s.plan_id = p.id
       WHERE s.pharmacy_id = 1
       ORDER BY s.id DESC LIMIT 1`
    );
    if (!rows.length) {
      // No subscription yet — auto-create a trial
      const now = new Date();
      const trialEnd = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
      await query(
        `INSERT INTO ds_subscriptions (pharmacy_id, plan_id, status, billing_cycle, current_period_start, current_period_end, trial_end, created_at)
         VALUES (1, 'trial', 'trialing', 'monthly', ?, ?, ?, ?)`,
        [now, trialEnd, trialEnd, now]
      );
      // Re-fetch with plan info
      const retry = await query(
        `SELECT s.*, p.name as plan_name, p.price_monthly, p.price_yearly,
                p.max_users, p.max_medicines, p.max_invoices_per_month, p.features
         FROM ds_subscriptions s
         JOIN ds_plans p ON s.plan_id = p.id
         WHERE s.pharmacy_id = 1
         ORDER BY s.id DESC LIMIT 1`
      );
      if (!retry.length) {
        return res.status(500).json({ error: "Failed to create trial subscription" });
      }
      const sub = retry[0];
      sub.features = sub.features ? sub.features.split(",") : [];
      return res.json(sub);
    }
    const sub = rows[0];

    // Lazy expiration check: if period has passed, expire the subscription
    if ((sub.status === 'active' || sub.status === 'trialing') && new Date(sub.current_period_end) < new Date()) {
      await query(`UPDATE ds_subscriptions SET status='expired' WHERE id=?`, [sub.id]);
      sub.status = 'expired';
    }

    sub.features = sub.features ? sub.features.split(",") : [];
    res.json(sub);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST upgrade/change plan
app.post("/api/subscription/upgrade", async (req, res) => {
  try {
    const { plan_id, billing_cycle = "yearly" } = req.body;
    const plans = await query("SELECT * FROM ds_plans WHERE id=?", [plan_id]);
    if (!plans.length) return res.status(400).json({ error: "Invalid plan" });
    const plan = plans[0];

    const existing = await query(
      "SELECT * FROM ds_subscriptions WHERE pharmacy_id=1 ORDER BY id DESC LIMIT 1"
    );

    const isTrial = plan_id === 'trial';
    const periodEnd = new Date();

    if (isTrial) {
      // Free trial: 3 days from now, no payment required
      periodEnd.setDate(periodEnd.getDate() + 3);
    } else if (billing_cycle === "yearly") {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    const price = isTrial ? 0 : (billing_cycle === "yearly" ? plan.price_yearly : plan.price_monthly);
    const status = isTrial ? 'trialing' : 'active';
    const trialEnd = isTrial ? new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) : null;

    if (existing.length) {
      await query(
        `UPDATE ds_subscriptions SET plan_id=?, status=?, billing_cycle=?,
         current_period_start=NOW(), current_period_end=?, trial_end=?, cancelled_at=NULL
         WHERE pharmacy_id=1`,
        [plan_id, status, isTrial ? 'monthly' : billing_cycle, periodEnd, trialEnd]
      );
      if (price > 0) {
        await query(
          `INSERT INTO ds_subscription_invoices (subscription_id, amount, currency, status, billing_cycle, period_start, period_end, paid_at)
           VALUES (?, ?, 'INR', 'paid', ?, NOW(), ?, NOW())`,
          [existing[0].id, price, isTrial ? 'monthly' : billing_cycle, periodEnd]
        );
      }
    } else {
      const result = await query(
        `INSERT INTO ds_subscriptions (pharmacy_id, plan_id, status, billing_cycle, current_period_start, current_period_end, trial_end)
         VALUES (1, ?, ?, ?, NOW(), ?, ?)`,
        [plan_id, status, isTrial ? 'monthly' : billing_cycle, periodEnd, trialEnd]
      );
      if (price > 0) {
        await query(
          `INSERT INTO ds_subscription_invoices (subscription_id, amount, currency, status, billing_cycle, period_start, period_end, paid_at)
           VALUES (?, ?, 'INR', 'paid', ?, NOW(), ?, NOW())`,
          [result.insertId, price, isTrial ? 'monthly' : billing_cycle, periodEnd]
        );
      }
    }
    res.json({ success: true, message: `Upgraded to ${plan.name} plan` });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST cancel subscription
app.post("/api/subscription/cancel", async (req, res) => {
  try {
    await query(
      "UPDATE ds_subscriptions SET status='cancelled', cancelled_at=NOW() WHERE pharmacy_id=1"
    );
    res.json({ success: true, message: "Subscription cancelled" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET subscription invoices
app.get("/api/subscription/invoices", async (req, res) => {
  try {
    const rows = await query(
      `SELECT i.*, s.plan_id, p.name as plan_name
       FROM ds_subscription_invoices i
       JOIN ds_subscriptions s ON i.subscription_id = s.id
       JOIN ds_plans p ON s.plan_id = p.id
       WHERE s.pharmacy_id = 1
       ORDER BY i.created_at DESC`
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET daily order count (for trial daily limit)
app.get("/api/subscription/daily-orders", async (req, res) => {
  try {
    const countRes = await query(
      `SELECT COUNT(*) AS total FROM ds_invoice WHERE date_of_joining::date = CURRENT_DATE`
    );
    const todayCount = Number(countRes[0]?.total) || 0;

    const subRows = await query(
      `SELECT s.plan_id, s.status, p.max_invoices_per_month
       FROM ds_subscriptions s
       JOIN ds_plans p ON s.plan_id = p.id
       WHERE s.pharmacy_id = 1
       ORDER BY s.id DESC LIMIT 1`
    );

    let dailyLimit = 999999; // default: unlimited
    if (subRows.length) {
      const { plan_id, status } = subRows[0];
      if (status === 'trialing' && plan_id === 'trial') {
        dailyLimit = 30; // trial: 30 orders per day
      }
    }

    res.json({
      today_count: todayCount,
      daily_limit: dailyLimit,
      remaining: Math.max(0, dailyLimit - todayCount),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET daily purchase count (for trial daily limit)
app.get("/api/subscription/daily-purchases", async (req, res) => {
  try {
    const countRes = await query(
      `SELECT COUNT(*) AS total FROM ds_purchases WHERE date_of_joining::date = CURRENT_DATE`
    );
    const todayCount = Number(countRes[0]?.total) || 0;

    const subRows = await query(
      `SELECT s.plan_id, s.status
       FROM ds_subscriptions s
       WHERE s.pharmacy_id = 1
       ORDER BY s.id DESC LIMIT 1`
    );

    let dailyLimit = 999999;
    if (subRows.length) {
      const { plan_id, status } = subRows[0];
      if (status === 'trialing' && plan_id === 'trial') {
        dailyLimit = 10; // trial: 10 purchases per day
      }
    }

    res.json({
      today_count: todayCount,
      daily_limit: dailyLimit,
      remaining: Math.max(0, dailyLimit - todayCount),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET usage stats
app.get("/api/subscription/usage", async (req, res) => {
  try {
    const users = await query("SELECT COUNT(*) total FROM ds_customers");
    const medicines = await query("SELECT COUNT(*) total FROM ds_medicines");
    const invoicesThisMonth = await query(
      `SELECT COUNT(*) total FROM ds_invoice WHERE EXTRACT(MONTH FROM date_of_joining) = EXTRACT(MONTH FROM NOW()) AND EXTRACT(YEAR FROM date_of_joining) = EXTRACT(YEAR FROM NOW())`
    );
    res.json({
      users_count: Number(users[0].total),
      medicines_count: Number(medicines[0].total),
      invoices_this_month: Number(invoicesThisMonth[0].total),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
