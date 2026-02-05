// server/routes/notifications.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// Get notifications
router.get('/', async (req, res) => {
    try {
        const [notifications] = await db.query(
            'SELECT * FROM notifications ORDER BY created_at DESC'
        );
        res.json(notifications);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Get unread notifications
router.get('/unread', async (req, res) => {
    try {
        const [notifications] = await db.query(
            'SELECT * FROM notifications WHERE read = 0 ORDER BY created_at DESC'
        );
        res.json(notifications);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Mark notification as read
router.put('/:id/read', async (req, res) => {
    try {
        await db.query('UPDATE notifications SET read = 1 WHERE id = ?', [req.params.id]);
        res.json({ message: 'Notifikasi telah dibaca' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

module.exports = router;
