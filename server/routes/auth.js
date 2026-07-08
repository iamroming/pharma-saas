import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { query } from "../db.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "medcount_jwt_secret";

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// POST /api/auth/sync — receive Supabase user info, create/find user, return JWT
router.post("/sync", async (req, res) => {
  try {
    const { supabase_uid, email, full_name, avatar_url, role: requestedRole } = req.body;

    if (!supabase_uid || !email) {
      return res.status(400).json({ error: "supabase_uid and email are required" });
    }

    const userRole = ['owner', 'employee'].includes(requestedRole) ? requestedRole : 'owner';

    // Check if user exists by supabase_uid
    let rows = await query("SELECT * FROM ds_user_auth WHERE supabase_uid = ?", [supabase_uid]);

    if (rows.length === 0) {
      // Check by email
      rows = await query("SELECT * FROM ds_user_auth WHERE email = ?", [email]);

      if (rows.length === 0) {
        // Create new user
        const result = await query(
          `INSERT INTO ds_user_auth (email, full_name, supabase_uid, role, date_of_joining)
           VALUES (?, ?, ?, ?, NOW())
           RETURNING id`,
          [email, full_name || "", supabase_uid, userRole]
        );
        const userId = result[0]?.id ?? result.insertId;
        const user = { id: userId, email, full_name: full_name || "", role: userRole };
        const token = generateToken(user);
        return res.json({ token, user });
      } else {
        // Link supabase_uid to existing email account
        await query("UPDATE ds_user_auth SET supabase_uid = ? WHERE id = ?", [supabase_uid, rows[0].id]);
        rows = await query("SELECT * FROM ds_user_auth WHERE id = ?", [rows[0].id]);
      }
    }

    const user = rows[0];

    // Update full_name and picture if provided
    if (full_name && !user.full_name) {
      await query("UPDATE ds_user_auth SET full_name = ? WHERE id = ?", [full_name, user.id]);
    }

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        branch_id: user.branch_id,
      },
    });
  } catch (err) {
    console.error("SYNC ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/register (email + password via Supabase)
router.post("/register", async (req, res) => {
  try {
    const { email, password, full_name, supabase_uid } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const existing = await query("SELECT id FROM ds_user_auth WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    let password_hash = null;
    if (password) {
      password_hash = await bcrypt.hash(password, 10);
    }

    const result = await query(
      `INSERT INTO ds_user_auth (email, password_hash, full_name, supabase_uid, role, date_of_joining)
       VALUES (?, ?, ?, ?, 'owner', NOW())
       RETURNING id`,
      [email, password_hash, full_name || "", supabase_uid || null]
    );

    const userId = result[0]?.id ?? result.insertId;
    const user = { id: userId, email, role: "owner" };
    const token = generateToken(user);

    res.status(201).json({
      token,
      user: { id: userId, email, full_name: full_name || "", role: "owner" },
    });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login (email + password)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const rows = await query("SELECT * FROM ds_user_auth WHERE email = ?", [email]);
    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = rows[0];

    if (!user.password_hash) {
      return res.status(401).json({
        error: "This account uses Google sign-in. Please login with Google.",
      });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        branch_id: user.branch_id,
      },
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me — verify token and return current user
router.get("/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const rows = await query(
      `SELECT u.id, u.email, u.full_name, u.role, u.branch_id, b.name AS branch_name, u.invited_by
       FROM ds_user_auth u
       LEFT JOIN ds_branches b ON u.branch_id = b.id
       WHERE u.id = ?`,
      [decoded.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Invalid or expired token" });
    }
    res.status(500).json({ error: err.message });
  }
});

export default router;
