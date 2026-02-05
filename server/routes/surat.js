// server/routes/surat.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { sanitizeString, validateEmail, validatePhone } = require('../middleware/validation');

// Configure multer for file uploads
const uploadDir = path.join(__dirname, '../public/uploads/surat');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueName = `surat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        // Hanya accept PDF, DOC, DOCX
        const allowedMimes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Hanya file PDF, DOC, DOCX yang diizinkan'), false);
        }
    },
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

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

// Get jenis surat (public - tanpa login)
router.get('/jenis', async (req, res) => {
    try {
        const [jenisSurat] = await db.query('SELECT * FROM jenis_surat ORDER BY nama_surat');
        res.json(jenisSurat);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Get all surat (admin only)
router.get('/', requireAdmin, async (req, res) => {
    try {
        const [surat] = await db.query(`
            SELECT ps.*, js.nama_surat, u.nama_lengkap as nama_pemohon_db, 
                   COALESCE(u.nik, w.nik) as nik_pemohon
            FROM pengajuan_surat ps
            LEFT JOIN jenis_surat js ON ps.jenis_surat_id = js.id
            LEFT JOIN users u ON ps.user_id = u.id
            LEFT JOIN warga w ON ps.warga_id = w.id
            ORDER BY ps.created_at DESC
        `);
        res.json(surat);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Get surat milik warga (auth)
router.get('/my-submissions', requireAuth, async (req, res) => {
    try {
        const [surat] = await db.query(`
            SELECT ps.*, js.nama_surat, js.biaya, js.waktu_proses
            FROM pengajuan_surat ps
            LEFT JOIN jenis_surat js ON ps.jenis_surat_id = js.id
            WHERE ps.user_id = ?
            ORDER BY ps.created_at DESC
        `, [req.session.userId]);
        res.json(surat);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Get tracking surat (public - gunakan tracking_id)
router.get('/track/:id', async (req, res) => {
    try {
        // Validate ID
        const id = parseInt(req.params.id);
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({ error: 'ID tidak valid' });
        }
        
        const [surat] = await db.query(`
            SELECT ps.*, js.nama_surat, js.waktu_proses
            FROM pengajuan_surat ps
            LEFT JOIN jenis_surat js ON ps.jenis_surat_id = js.id
            WHERE ps.id = ?
        `, [id]);
        
        if (surat.length === 0) {
            return res.status(404).json({ error: 'Pengajuan surat tidak ditemukan' });
        }
        res.json(surat[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Get surat by ID
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({ error: 'ID tidak valid' });
        }
        
        const [surat] = await db.query(`
            SELECT ps.*, js.nama_surat, js.biaya, js.waktu_proses
            FROM pengajuan_surat ps
            LEFT JOIN jenis_surat js ON ps.jenis_surat_id = js.id
            WHERE ps.id = ? AND (ps.user_id = ? OR ? IN ('kepala_desa', 'sekretaris', 'kaur'))
        `, [id, req.session.userId, req.session.role]);
        
        if (surat.length === 0) {
            return res.status(404).json({ error: 'Surat tidak ditemukan' });
        }
        res.json(surat[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Create pengajuan surat (public - tanpa login wajib)
router.post('/', async (req, res) => {
    const { jenis_surat_id, nama_pemohon, email_pemohon, telepon_pemohon, keperluan } = req.body;
    
    if (!jenis_surat_id || !nama_pemohon || !email_pemohon || !telepon_pemohon) {
        return res.status(400).json({ error: 'Data tidak lengkap' });
    }
    
    // Validate input
    const jId = parseInt(jenis_surat_id);
    if (isNaN(jId) || jId <= 0) {
        return res.status(400).json({ error: 'Jenis surat tidak valid' });
    }
    
    if (!validateEmail(email_pemohon)) {
        return res.status(400).json({ error: 'Email tidak valid' });
    }
    
    if (!validatePhone(telepon_pemohon.replace(/\D/g, ''))) {
        return res.status(400).json({ error: 'Nomor telepon tidak valid' });
    }
    
    if (nama_pemohon.length < 3 || nama_pemohon.length > 100) {
        return res.status(400).json({ error: 'Nama pemohon harus 3-100 karakter' });
    }
    
    if (keperluan && keperluan.length > 500) {
        return res.status(400).json({ error: 'Keperluan maksimal 500 karakter' });
    }
    
    try {
        // Sanitize input
        const sanitizedNama = sanitizeString(nama_pemohon);
        const sanitizedKeperluan = sanitizeString(keperluan);
        
        const userId = req.session.userId || null;
        
        const [result] = await db.query(
            `INSERT INTO pengajuan_surat 
            (user_id, jenis_surat_id, nama_pemohon, email_pemohon, telepon_pemohon, keperluan, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [userId, jId, sanitizedNama, email_pemohon, telepon_pemohon, sanitizedKeperluan, 'pending']
        );
        
        // Create notification untuk admin
        const adminUsers = await db.query('SELECT id FROM users WHERE role IN ("kepala_desa", "sekretaris", "kaur")');
        if (adminUsers[0].length > 0) {
            for (const admin of adminUsers[0]) {
                await db.query(
                    'INSERT INTO notifications (user_id, judul, pesan, tipe) VALUES (?, ?, ?, ?)',
                    [admin.id, 'Pengajuan Surat Baru', `${sanitizedNama} telah mengajukan surat baru`, 'info']
                );
            }
        }
        
        res.status(201).json({ 
            id: result.insertId,
            message: 'Pengajuan surat berhasil dibuat',
            trackingId: result.insertId,
            email: email_pemohon
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Update surat (admin only)
router.put('/:id', requireAdmin, async (req, res) => {
    const { status, catatan } = req.body;
    
    if (!status) {
        return res.status(400).json({ error: 'Status diperlukan' });
    }
    
    // Validate status enum
    const validStatus = ['pending', 'diproses', 'selesai', 'ditolak'];
    if (!validStatus.includes(status)) {
        return res.status(400).json({ error: 'Status tidak valid' });
    }
    
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ error: 'ID tidak valid' });
    }
    
    try {
        // Sanitize catatan
        const sanitizedCatatan = catatan ? sanitizeString(catatan) : null;
        
        await db.query(
            'UPDATE pengajuan_surat SET status = ?, catatan = ? WHERE id = ?',
            [status, sanitizedCatatan, id]
        );
        
        // Get user_id untuk notification
        const [surat] = await db.query('SELECT user_id FROM pengajuan_surat WHERE id = ?', [id]);
        if (surat[0] && surat[0].user_id) {
            await db.query(
                'INSERT INTO notifications (user_id, judul, pesan, tipe) VALUES (?, ?, ?, ?)',
                [surat[0].user_id, 'Update Pengajuan Surat', `Status pengajuan surat Anda berubah menjadi: ${status}`, 'info']
            );
        }
        
        res.json({ success: true, message: 'Surat berhasil diperbarui' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Kesalahan server' });
    }
});

// Alias route untuk update status (kompatibel dengan frontend)
router.put('/:id/status', requireAdmin, async (req, res) => {
    // Arahkan ke PUT /:id handler
    req.params.id = req.params.id;
    // Lanjut handler di atas
    const { status, catatan } = req.body;
    
    if (!status) {
        return res.status(400).json({ success: false, error: 'Status diperlukan' });
    }
    
    const validStatus = ['pending', 'diproses', 'selesai', 'ditolak'];
    if (!validStatus.includes(status)) {
        return res.status(400).json({ success: false, error: 'Status tidak valid' });
    }
    
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ success: false, error: 'ID tidak valid' });
    }
    
    try {
        const sanitizedCatatan = catatan ? sanitizeString(catatan) : null;
        
        await db.query(
            'UPDATE pengajuan_surat SET status = ?, catatan = ? WHERE id = ?',
            [status, sanitizedCatatan, id]
        );
        
        const [surat] = await db.query('SELECT user_id FROM pengajuan_surat WHERE id = ?', [id]);
        if (surat[0] && surat[0].user_id) {
            await db.query(
                'INSERT INTO notifications (user_id, judul, pesan, tipe) VALUES (?, ?, ?, ?)',
                [surat[0].user_id, 'Update Pengajuan Surat', `Status pengajuan surat Anda berubah menjadi: ${status}`, 'info']
            );
        }
        
        res.json({ success: true, message: 'Surat berhasil diperbarui' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Kesalahan server' });
    }
});

// Delete surat (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ error: 'ID tidak valid' });
    }
    
    try {
        await db.query('DELETE FROM pengajuan_surat WHERE id = ?', [id]);
        res.json({ message: 'Surat berhasil dihapus' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Upload dokumen surat (admin only)
router.post('/:id/upload', requireAdmin, upload.single('file'), async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ error: 'ID tidak valid' });
    }
    
    if (!req.file) {
        return res.status(400).json({ error: 'File tidak diunggah' });
    }
    
    try {
        // Check if surat exists
        const [surat] = await db.query('SELECT * FROM pengajuan_surat WHERE id = ?', [id]);
        if (surat.length === 0) {
            // Delete uploaded file jika surat tidak ditemukan
            fs.unlinkSync(req.file.path);
            return res.status(404).json({ error: 'Pengajuan surat tidak ditemukan' });
        }
        
        // Update database dengan nama file
        const fileName = req.file.filename;
        await db.query(
            'UPDATE pengajuan_surat SET file_surat = ?, file_name = ? WHERE id = ?',
            [fileName, req.file.originalname, id]
        );
        
        res.json({ 
            success: true, 
            message: 'File berhasil diunggah',
            fileName: fileName,
            originalName: req.file.originalname
        });
    } catch (error) {
        console.error(error);
        // Delete uploaded file jika ada error
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ error: 'Kesalahan server saat upload file' });
    }
});

// Download dokumen surat (public - gunakan tracking ID)
router.get('/:id/download', async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ error: 'ID tidak valid' });
    }
    
    try {
        const [surat] = await db.query(
            'SELECT file_surat, file_name FROM pengajuan_surat WHERE id = ?',
            [id]
        );
        
        if (surat.length === 0) {
            return res.status(404).json({ error: 'Pengajuan surat tidak ditemukan' });
        }
        
        const { file_surat, file_name } = surat[0];
        
        if (!file_surat) {
            return res.status(404).json({ error: 'Dokumen belum tersedia' });
        }
        
        const filePath = path.join(uploadDir, file_surat);
        
        // Check if file exists
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'File tidak ditemukan di server' });
        }
        
        // Set headers untuk download
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Disposition', `attachment; filename="${file_name || file_surat}"`);
        
        // Stream file ke user
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);
        
        fileStream.on('error', (error) => {
            console.error(error);
            if (!res.headersSent) {
                res.status(500).json({ error: 'Kesalahan saat mengunduh file' });
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

module.exports = router;
