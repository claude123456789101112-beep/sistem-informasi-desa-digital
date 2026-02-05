// server/routes/auth.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const { sanitizeString, validateEmail, validateNIK, validatePhone, validateUsername, validatePasswordLength } = require('../middleware/validation');

// Login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Username dan password diperlukan' });
    }
    
    // Sanitize input
    const sanitizedUsername = sanitizeString(username).toLowerCase();
    
    if (!validateUsername(sanitizedUsername)) {
        return res.status(400).json({ error: 'Username tidak valid' });
    }
    
    try {
        const [users] = await db.query('SELECT * FROM users WHERE username = ?', [sanitizedUsername]);
        
        if (users.length === 0) {
            return res.status(401).json({ error: 'Username atau password salah' });
        }
        
        const user = users[0];
        if (user.password !== password) {
            return res.status(401).json({ error: 'Username atau password salah' });
        }
        
        req.session.userId = user.id;
        req.session.username = user.username;
        req.session.role = user.role;
        req.session.nama_lengkap = user.nama_lengkap;
        
        // Redirect berdasarkan role
        let redirectUrl = '/';
        if (['kepala_desa', 'sekretaris', 'kaur'].includes(user.role)) {
            redirectUrl = '/admin-dashboard';
        } else if (user.role === 'warga') {
            redirectUrl = '/warga-dashboard';
        }
        
        res.json({ 
            message: 'Login berhasil',
            user: { 
                id: user.id, 
                username: user.username, 
                role: user.role,
                nama_lengkap: user.nama_lengkap
            },
            redirectUrl
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// Register warga (Public - tanpa login)
router.post('/register', async (req, res) => {
    const { username, password, nama_lengkap, nik, email, telepon, alamat } = req.body;
    
    if (!username || !password || !nama_lengkap || !nik) {
        return res.status(400).json({ error: 'Data tidak lengkap' });
    }
    
    // Validate input
    if (!validateUsername(username)) {
        return res.status(400).json({ error: 'Username harus 3-20 karakter, hanya alfanumerik, underscore, dan dash' });
    }
    
    if (!validatePasswordLength(password)) {
        return res.status(400).json({ error: 'Password minimal 6 karakter' });
    }
    
    if (!validateNIK(nik.replace(/\D/g, ''))) {
        return res.status(400).json({ error: 'NIK harus 16 digit' });
    }
    
    if (email && !validateEmail(email)) {
        return res.status(400).json({ error: 'Email tidak valid' });
    }
    
    if (telepon && !validatePhone(telepon.replace(/\D/g, ''))) {
        return res.status(400).json({ error: 'Nomor telepon tidak valid (10-15 digit)' });
    }
    
    try {
        // Check if username sudah ada
        const [existingUser] = await db.query('SELECT id FROM users WHERE username = ?', [username.toLowerCase()]);
        if (existingUser.length > 0) {
            return res.status(400).json({ error: 'Username sudah terdaftar' });
        }
        
        // Check if NIK sudah ada
        const [existingNIK] = await db.query('SELECT id FROM users WHERE nik = ?', [nik]);
        if (existingNIK.length > 0) {
            return res.status(400).json({ error: 'NIK sudah terdaftar' });
        }
        
        // Sanitize input
        const sanitizedNama = sanitizeString(nama_lengkap);
        const sanitizedAlamat = sanitizeString(alamat);
        
        // Insert new user
        const [result] = await db.query(
            'INSERT INTO users (username, password, nama_lengkap, nik, role, email, telepon, alamat) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [username.toLowerCase(), password, sanitizedNama, nik, 'warga', email, telepon, sanitizedAlamat]
        );
        
        // Also insert ke tabel warga
        await db.query(
            'INSERT INTO warga (nama, nik, alamat, telepon, email) VALUES (?, ?, ?, ?, ?)',
            [sanitizedNama, nik, sanitizedAlamat, telepon, email]
        );
        
        res.status(201).json({ 
            message: 'Registrasi berhasil. Silakan login.',
            userId: result.insertId
        });
    } catch (error) {
        console.error(error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Username atau NIK sudah terdaftar' });
        } else {
            res.status(500).json({ error: 'Kesalahan server' });
        }
    }
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logout berhasil' });
});

// Get current user
router.get('/me', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Belum login' });
    }
    res.json({ 
        id: req.session.userId, 
        username: req.session.username, 
        role: req.session.role,
        nama_lengkap: req.session.nama_lengkap
    });
});

// Check auth status
router.get('/check', (req, res) => {
    if (!req.session.userId) {
        return res.json({ authenticated: false });
    }
    res.json({ 
        authenticated: true,
        user: {
            id: req.session.userId,
            username: req.session.username,
            role: req.session.role,
            nama_lengkap: req.session.nama_lengkap
        }
    });
});

module.exports = router;
