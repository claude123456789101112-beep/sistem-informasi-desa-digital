// server/routes/dashboard.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// Middleware untuk check auth
const requireAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Harus login' });
    }
    next();
};

// Middleware untuk check admin role
const requireAdmin = (req, res, next) => {
    const adminRoles = ['kepala_desa', 'sekretaris', 'kaur'];
    if (!req.session.userId || !adminRoles.includes(req.session.role)) {
        return res.status(403).json({ error: 'Akses ditolak' });
    }
    next();
};

// Get dashboard stats untuk admin
router.get('/admin-stats', requireAdmin, async (req, res) => {
    try {
        const [wargaCount] = await db.query('SELECT COUNT(*) as total FROM warga');
        const [suratCount] = await db.query('SELECT COUNT(*) as total FROM pengajuan_surat');
        const [suratPending] = await db.query('SELECT COUNT(*) as total FROM pengajuan_surat WHERE status = "pending"');
        const [suratSelesai] = await db.query('SELECT COUNT(*) as total FROM pengajuan_surat WHERE status = "selesai"');
        
        res.json({
            total_warga: wargaCount[0].total,
            total_surat: suratCount[0].total,
            surat_pending: suratPending[0].total,
            surat_selesai: suratSelesai[0].total
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Get dashboard stats untuk warga
router.get('/warga-stats', requireAuth, async (req, res) => {
    try {
        const [suratCount] = await db.query(
            'SELECT COUNT(*) as total FROM pengajuan_surat WHERE user_id = ?',
            [req.session.userId]
        );
        const [suratPending] = await db.query(
            'SELECT COUNT(*) as total FROM pengajuan_surat WHERE user_id = ? AND status = "pending"',
            [req.session.userId]
        );
        const [suratSelesai] = await db.query(
            'SELECT COUNT(*) as total FROM pengajuan_surat WHERE user_id = ? AND status = "selesai"',
            [req.session.userId]
        );
        
        res.json({
            total_surat: suratCount[0].total,
            surat_pending: suratPending[0].total,
            surat_selesai: suratSelesai[0].total
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Get recent activities untuk admin
router.get('/admin-recent', requireAdmin, async (req, res) => {
    try {
        const [activities] = await db.query(`
            SELECT ps.*, js.nama_surat
            FROM pengajuan_surat ps
            LEFT JOIN jenis_surat js ON ps.jenis_surat_id = js.id
            ORDER BY ps.created_at DESC
            LIMIT 10
        `);
        res.json(activities);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Get recent activities untuk warga
router.get('/warga-recent', requireAuth, async (req, res) => {
    try {
        const [activities] = await db.query(`
            SELECT ps.*, js.nama_surat
            FROM pengajuan_surat ps
            LEFT JOIN jenis_surat js ON ps.jenis_surat_id = js.id
            WHERE ps.user_id = ?
            ORDER BY ps.created_at DESC
            LIMIT 10
        `, [req.session.userId]);
        res.json(activities);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Get profil desa (public)
router.get('/profil-desa', async (req, res) => {
    try {
        const [profil] = await db.query('SELECT * FROM profil_desa LIMIT 1');
        if (profil.length === 0) {
            return res.status(404).json({ error: 'Profil desa tidak ditemukan' });
        }
        res.json(profil[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Update profil desa (admin only)
router.put('/profil-desa', requireAdmin, async (req, res) => {
    const { nama_desa, kecamatan, kabupaten, provinsi, luas_wilayah, jumlah_penduduk, 
            kepala_desa, sekretaris_desa, kontak_desa, email_desa, deskripsi, 
            potensi_wisata, potensi_umkm } = req.body;
    
    try {
        await db.query(`
            UPDATE profil_desa 
            SET nama_desa = ?, kecamatan = ?, kabupaten = ?, provinsi = ?, 
                luas_wilayah = ?, jumlah_penduduk = ?, kepala_desa = ?, 
                sekretaris_desa = ?, kontak_desa = ?, email_desa = ?, 
                deskripsi = ?, potensi_wisata = ?, potensi_umkm = ?
            WHERE id = 1
        `, [nama_desa, kecamatan, kabupaten, provinsi, luas_wilayah, jumlah_penduduk,
            kepala_desa, sekretaris_desa, kontak_desa, email_desa, deskripsi,
            potensi_wisata, potensi_umkm]);
        
        res.json({ message: 'Profil desa berhasil diperbarui' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

module.exports = router;
