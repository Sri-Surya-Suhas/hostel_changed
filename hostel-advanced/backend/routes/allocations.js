const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, requireRole } = require("../middleware/auth");

// Get allocations
router.get("/", verifyToken, async (req, res) => {
  try {
    let query, params;

    if (req.user.role === "student") {
      query = `
        SELECT a.*, u.name as student_name, u.email as student_email,
               r.room_number, r.floor, r.type
        FROM allocations a
        JOIN users u ON a.student_id = u.id
        JOIN rooms r ON a.room_id = r.id
        WHERE a.student_id = ?
        ORDER BY a.created_at DESC
      `;
      params = [req.user.id];
    } else {
      query = `
        SELECT a.*, u.name as student_name, u.email as student_email,
               r.room_number, r.floor, r.type
        FROM allocations a
        JOIN users u ON a.student_id = u.id
        JOIN rooms r ON a.room_id = r.id
        ORDER BY a.created_at DESC
      `;
      params = [];
    }

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Allocate student to room (admin)
router.post("/", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { student_id, room_id, check_in } = req.body;

    if (!student_id || !room_id) {
      return res.status(400).json({ error: "Student and room are required" });
    }

    // Check if student already has active allocation
    const [existing] = await db.query(
      "SELECT id FROM allocations WHERE student_id = ? AND status = 'active'",
      [student_id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: "Student already has an active room allocation" });
    }

    try {
      await db.query(
        "CALL allocate_room(?, ?, ?)",
        [student_id, room_id, check_in || new Date()]
      );
      res.status(201).json({ message: "Student allocated to room" });
    } catch (dbErr) {
      if (dbErr.sqlState === '45000' && dbErr.message === 'Room is already full') {
        return res.status(400).json({ error: dbErr.message });
      }
      // Re-throw if it wasn't our explicit trigger error
      throw dbErr;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Deallocate (admin)
router.delete("/:id", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    await db.query(
      "UPDATE allocations SET status = 'checked_out', check_out = ? WHERE id = ?",
      [new Date(), req.params.id]
    );
    res.json({ message: "Student deallocated" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
