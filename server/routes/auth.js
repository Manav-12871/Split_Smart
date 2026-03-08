const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/connection');

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, upi_id } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, error: 'All fields are required' });
        }

        // Check if email already exists
        const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);

        if (existingUser) {
            return res.status(400).json({ success: false, error: 'Email already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user
        const result = db.prepare(`
            INSERT INTO users (name, email, password_hash, upi_id)
            VALUES (?, ?, ?, ?)
        `).run(name, email, hashedPassword, upi_id || null);

        const userId = result.lastInsertRowid;

        // Generate JWT
        const userPayload = { id: userId, email, name, upi_id: upi_id || null };
        const token = jwt.sign(userPayload, process.env.JWT_SECRET);

        res.json({
            success: true,
            data: {
                token,
                user: userPayload
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Email and password are required' });
        }

        const getUserStmt = db.prepare('SELECT * FROM users WHERE email = ?');
        const user = getUserStmt.get(email);

        if (!user) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        const passwordMatch = await bcrypt.compare(password, user.password_hash);

        if (!passwordMatch) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        // Generate JWT
        const userPayload = { id: user.id, email: user.email, name: user.name, upi_id: user.upi_id || null };
        const token = jwt.sign(userPayload, process.env.JWT_SECRET);

        res.json({
            success: true,
            data: {
                token,
                user: { id: user.id, email: user.email, name: user.name, upi_id: user.upi_id || null }
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

// PUT /api/auth/profile
const authMiddleware = require('../middleware/auth');

router.put('/profile', authMiddleware, async (req, res) => {
    try {
        const { name, upi_id } = req.body;
        const userId = req.user.id;

        if (!name) {
            return res.status(400).json({ success: false, error: 'Name is required' });
        }

        // Update user
        db.prepare(`
            UPDATE users SET name = ?, upi_id = ? WHERE id = ?
        `).run(name, upi_id || null, userId);

        // Fetch updated user to generate new token
        const user = db.prepare('SELECT id, email, name, upi_id FROM users WHERE id = ?').get(userId);

        const userPayload = { id: user.id, email: user.email, name: user.name, upi_id: user.upi_id || null };
        const token = jwt.sign(userPayload, process.env.JWT_SECRET);

        res.json({
            success: true,
            data: {
                token,
                user: userPayload
            }
        });

    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

module.exports = router;
