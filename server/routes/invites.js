import express from "express";
import { query } from "../db.js";
import crypto from "crypto";

const router = express.Router();

function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

// GET ALL INVITES for a given user
router.get("/", async (req, res) => {
  try {
    const { supabase_uid } = req.query;
    if (!supabase_uid) {
      return res.status(400).json({ error: "supabase_uid is required" });
    }

    const users = await query("SELECT id, role, branch_id, email FROM ds_user_auth WHERE supabase_uid = ?", [supabase_uid]);
    if (!users.length) {
      return res.status(404).json({ error: "User not found" });
    }
    const user = users[0];

    let invites;
    if (user.role === 'owner' || user.role === 'admin' || user.role === 'superadmin') {
      invites = await query(
        `SELECT i.*, b.name AS branch_name, u.full_name AS invited_by_name
         FROM ds_branch_invites i
         LEFT JOIN ds_branches b ON i.branch_id = b.id
         LEFT JOIN ds_user_auth u ON i.invited_by = u.id
         WHERE i.invited_by = ?
         ORDER BY i.created_at DESC`,
        [user.id]
      );
    } else {
      invites = await query(
        `SELECT i.*, b.name AS branch_name, u.full_name AS invited_by_name
         FROM ds_branch_invites i
         LEFT JOIN ds_branches b ON i.branch_id = b.id
         LEFT JOIN ds_user_auth u ON i.invited_by = u.id
         WHERE i.email = ?
         ORDER BY i.created_at DESC`,
        [user.email]
      );
    }

    res.json(invites);
  } catch (e) {
    console.error("GET INVITES ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// SEND INVITE (owner only)
router.post("/", async (req, res) => {
  try {
    const { email, branch_id, supabase_uid, timing } = req.body;

    if (!email || !branch_id || !supabase_uid) {
      return res.status(400).json({ error: "email, branch_id, and supabase_uid are required" });
    }

    const users = await query("SELECT id, role FROM ds_user_auth WHERE supabase_uid = ?", [supabase_uid]);
    if (!users.length) {
      return res.status(404).json({ error: "User not found" });
    }

    const invitingUser = users[0];
    if (!['owner', 'admin', 'superadmin'].includes(invitingUser.role)) {
      return res.status(403).json({ error: "Only owners can send invites" });
    }

    const branches = await query("SELECT id FROM ds_branches WHERE id = ?", [branch_id]);
    if (!branches.length) {
      return res.status(404).json({ error: "Branch not found" });
    }

    // Check for existing pending invite for this email
    const existing = await query(
      "SELECT id FROM ds_branch_invites WHERE email = ? AND branch_id = ? AND status = 'pending'",
      [email, branch_id]
    );
    if (existing.length) {
      return res.status(400).json({ error: "A pending invite already exists for this email at this branch" });
    }

    const token = generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const result = await query(
      `INSERT INTO ds_branch_invites (email, branch_id, invited_by, token, timing, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [email, branch_id, invitingUser.id, token, timing || null, expiresAt]
    );

    res.json({ success: true, id: result.insertId, token, expires_at: expiresAt });
  } catch (e) {
    console.error("SEND INVITE ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// VALIDATE INVITE TOKEN
router.get("/validate/:token", async (req, res) => {
  try {
    const { token } = req.params;

    // Only accept pending invites (single-use: accepted/expired tokens are rejected)
    const invites = await query(
      `SELECT i.*, b.name AS branch_name
       FROM ds_branch_invites i
       LEFT JOIN ds_branches b ON i.branch_id = b.id
       WHERE i.token = ? AND i.status = 'pending'`,
      [token]
    );

    if (!invites.length) {
      return res.status(404).json({ error: "Invalid, already used, or expired invite code" });
    }

    const invite = invites[0];

    if (invite.expires_at && new Date(invite.expires_at) < new Date()) {
      await query("UPDATE ds_branch_invites SET status = 'expired' WHERE id = ?", [invite.id]);
      return res.status(404).json({ error: "Invite has expired" });
    }

    res.json(invite);
  } catch (e) {
    console.error("VALIDATE INVITE ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// ACCEPT INVITE (employee joins branch via Google auth)
router.post("/accept/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { supabase_uid } = req.body;

    if (!supabase_uid) {
      return res.status(400).json({ error: "supabase_uid is required" });
    }

    // Single-use: only accept pending invites
    const invites = await query(
      "SELECT * FROM ds_branch_invites WHERE token = ? AND status = 'pending'",
      [token]
    );

    if (!invites.length) {
      return res.status(404).json({ error: "Invalid, already used, or expired invite code" });
    }

    const invite = invites[0];

    if (invite.expires_at && new Date(invite.expires_at) < new Date()) {
      await query("UPDATE ds_branch_invites SET status = 'expired' WHERE id = ?", [invite.id]);
      return res.status(400).json({ error: "Invite has expired" });
    }

    // Get user (must exist via Google auth first)
    const users = await query("SELECT * FROM ds_user_auth WHERE supabase_uid = ?", [supabase_uid]);
    if (!users.length) {
      return res.status(404).json({ error: "User not found. Please sign up with Google first." });
    }

    const user = users[0];

    // Email must match invite
    if (user.email !== invite.email) {
      return res.status(400).json({ error: `This invite is for ${invite.email}, not ${user.email}` });
    }

    // Update user: set branch, role=employee, timing
    await query(
      "UPDATE ds_user_auth SET branch_id = ?, role = 'employee', invited_by = ? WHERE id = ?",
      [invite.branch_id, invite.invited_by, user.id]
    );

    // Mark invite as accepted (single-use: can never be reused)
    await query(
      "UPDATE ds_branch_invites SET status = 'accepted' WHERE id = ?",
      [invite.id]
    );

    res.json({
      success: true,
      branch_id: invite.branch_id,
      branch_name: invite.branch_name || null,
      timing: invite.timing || null,
    });
  } catch (e) {
    console.error("ACCEPT INVITE ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

// DELETE INVITE
router.delete("/:id", async (req, res) => {
  try {
    await query("DELETE FROM ds_branch_invites WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    console.error("DELETE INVITE ERROR:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;
