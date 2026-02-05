// server/routes/warga.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// Middleware untuk check admin role
const requireAdmin = (req, res, next) => {
    const adminRoles = ['kepala_desa', 'sekretaris', 'kaur'];
    if (!req.session.userId || !adminRoles.includes(req.session.role)) {
        return res.status(403).json({ error: 'Akses ditolak' });
    }
    next();
};

// Get all warga
router.get('/', async (req, res) => {
    try {
        const [warga] = await db.query('SELECT * FROM warga ORDER BY created_at DESC');
        res.json(warga);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Get warga by ID
router.get('/:id', async (req, res) => {
    try {
        const [warga] = await db.query('SELECT * FROM warga WHERE id = ?', [req.params.id]);
        if (warga.length === 0) {
            return res.status(404).json({ error: 'Warga tidak ditemukan' });
        }
        res.json(warga[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Create warga
router.post('/', async (req, res) => {
    const { nama, nik, alamat, telepon, email, pekerjaan } = req.body;
    
    if (!nama || !nik) {
        return res.status(400).json({ error: 'Nama dan NIK diperlukan' });
    }
    
    try {
        const [result] = await db.query(
            'INSERT INTO warga (nama, nik, alamat, telepon, email, pekerjaan) VALUES (?, ?, ?, ?, ?, ?)',
            [nama, nik, alamat, telepon, email || null, pekerjaan || null]
        );
        res.status(201).json({ id: result.insertId, message: 'Warga berhasil ditambahkan' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Update warga (admin only)
router.put('/:id', requireAdmin, async (req, res) => {
    const { nama, nik, alamat, telepon, email, pekerjaan } = req.body;
    
    try {
        await db.query(
            'UPDATE warga SET nama = ?, nik = ?, alamat = ?, telepon = ?, email = ?, pekerjaan = ? WHERE id = ?',
            [nama, nik, alamat, telepon || null, email || null, pekerjaan || null, req.params.id]
        );
        res.json({ message: 'Warga berhasil diperbarui' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Delete warga (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
    try {
        await db.query('DELETE FROM warga WHERE id = ?', [req.params.id]);
        res.json({ message: 'Warga berhasil dihapus' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

module.exports = router;
