const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcrypt");

// SIGNUP
router.post("/signup", async (req, res) => {
    const { username, pin } = req.body;

    try {
        const hashedPin = await bcrypt.hash(pin, 10);

        const sql = "INSERT INTO users (username, pin) VALUES (?, ?)";
        db.query(sql, [username, hashedPin], (err, result) => {
            if (err) return res.status(500).json(err);
            res.json({ message: "User created ✅" });
        });

    } catch (err) {
        res.status(500).json(err);
    }
});

// LOGIN
router.post("/login", (req, res) => {
    const { username, pin } = req.body;

    const sql = "SELECT * FROM users WHERE username = ?";
    db.query(sql, [username], async (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.length === 0) return res.status(400).json({ message: "User not found" });

        const user = result[0];

        const match = await bcrypt.compare(pin, user.pin);
        if (!match) return res.status(400).json({ message: "Wrong pin" });

        res.json({ message: "Login successful 🔥", user });
    });
});

module.exports = router;