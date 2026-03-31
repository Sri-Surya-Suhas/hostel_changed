const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, requireRole } = require("../middleware/auth");

// Get all rooms with occupancy info
router.get("/", verifyToken, async (req, res) => {
  try {
    const [rooms] = await db.query(`
      SELECT r.*,
        (SELECT COUNT(*) FROM allocations a WHERE a.room_id = r.id AND a.status = 'active') as occupied
      FROM rooms r
      ORDER BY r.room_number
    `);
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Create room (admin only)
router.post("/", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { room_number, floor, type, capacity, status } = req.body;

    if (!room_number || !capacity) {
      return res.status(400).json({ error: "Room number and capacity are required" });
    }

    await db.query(
      "INSERT INTO rooms (room_number, floor, type, capacity, status) VALUES (?, ?, ?, ?, ?)",
      [room_number, floor || 1, type || "double", capacity, status || "available"]
    );

    res.status(201).json({ message: "Room created" });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Room number already exists" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

// Update room (admin only)
router.put("/:id", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { room_number, floor, type, capacity, status } = req.body;
    await db.query(
      "UPDATE rooms SET room_number = ?, floor = ?, type = ?, capacity = ?, status = ? WHERE id = ?",
      [room_number, floor, type, capacity, status, req.params.id]
    );
    res.json({ message: "Room updated" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Delete room (admin only)
router.delete("/:id", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    await db.query("DELETE FROM rooms WHERE id = ?", [req.params.id]);
    res.json({ message: "Room deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;