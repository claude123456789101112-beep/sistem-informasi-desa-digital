// server/server.js
const express = require('express');
const session = require('express-session');
const path = require('path');
const db = require('./db');

// Import routes
const authRoutes = require('./routes/auth');
const suratRoutes = require('./routes/surat');
const wargaRoutes = require('./routes/warga');
const dashboardRoutes = require('./routes/dashboard');
const notificationRoutes = require('./routes/notifications');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session
app.use(session({
    secret: 'desa-digital-secret-2026',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000, httpOnly: true }
}));

// Auth middleware
const requireAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Harus login' });
    }
    next();
};

const requireAdmin = (req, res, next) => {
    const adminRoles = ['kepala_desa', 'sekretaris', 'kaur'];
    if (!req.session.userId || !adminRoles.includes(req.session.role)) {
        return res.redirect('/login');
    }
    next();
};

// ========== SETUP ROUTE ==========
app.get('/setup', async (req, res) => {
    try {
        const fs = require('fs');
        const sqlFile = fs.readFileSync(path.join(__dirname, '../database/desa_digital.sql'), 'utf8');
        
        // Split queries
        const queries = sqlFile.split(';').filter(q => q.trim());
        
        for (const query of queries) {
            if (query.trim()) {
                await db.query(query);
            }
        }
        
        // Check data
        const [users] = await db.query('SELECT COUNT(*) as total FROM users');
        const [jenis] = await db.query('SELECT COUNT(*) as total FROM jenis_surat');
        
        res.send(`
            <html>
            <head><title>Setup Database</title><style>body { font-family: Arial; padding: 20px; }</style></head>
            <body>
                <h1>✓ Database Setup Berhasil!</h1>
                <ul>
                    <li>✓ Total Users: ${users[0]?.total || 0}</li>
                    <li>✓ Jenis Surat: ${jenis[0]?.total || 0}</li>
                </ul>
                <p><a href="/login" style="padding: 10px 20px; background: #2e7d32; color: white; text-decoration: none; border-radius: 5px;">Ke Halaman Login</a></p>
            </body>
            </html>
        `);
    } catch (error) {
        console.error(error);
        res.send(`<h1>❌ Error: ${error.message}</h1>`);
    }
});

// ========== MOUNT ROUTES ==========

// Mount auth routes
app.use('/api/auth', authRoutes);

// Mount surat routes
app.use('/api/surat', suratRoutes);

// Mount warga routes
app.use('/api/warga', wargaRoutes);

// Mount dashboard routes
app.use('/api/dashboard', dashboardRoutes);

// Mount notification routes
app.use('/api/notifications', notificationRoutes);

// ========== PUBLIC API ROUTES ==========

// Public - Get profil desa
app.get('/api/profil', async (req, res) => {
    try {
        const [profil] = await db.query('SELECT * FROM profil_desa LIMIT 1');
        if (profil.length === 0) {
            return res.json({
                nama: 'Desa Makmur Digital',
                lokasi: 'Kecamatan Sejahtera, Kabupaten Palangka Raya',
                luas: '250 Hektar',
                jumlah_penduduk: 4250,
                kepala_desa: 'Bapak Agus Santoso',
                sekretaris: 'Ibu Siti Rahayu',
                potensi_wisata: [
                    'Air Terjun Alam',
                    'Perkebunan Organik',
                    'Homestay Tradisional'
                ],
                umkm: [
                    'Kerajinan Bambu',
                    'Produk Madu Organik',
                    'Makanan Tradisional'
                ],
                fasilitas: [
                    'Puskesmas Desa',
                    'SD Negeri 01',
                    'Lapangan Olahraga',
                    'Perpustakaan Desa'
                ]
            });
        }
        res.json(profil[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Kesalahan server' });
    }
});

// ========== HTML ROUTES ==========
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

// Admin Dashboard
app.get('/admin-dashboard', requireAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html'));
});

// Warga Dashboard
app.get('/warga-dashboard', (req, res) => {
    if (req.session.userId && req.session.role === 'warga') {
        res.sendFile(path.join(__dirname, 'public', 'warga-dashboard.html'));
    } else {
        res.redirect('/login');
    }
});

// Legacy routes
app.get('/dashboard', (req, res) => {
    if (!req.session.userId) return res.redirect('/login');
    const adminRoles = ['kepala_desa', 'sekretaris', 'kaur'];
    if (adminRoles.includes(req.session.role)) {
        res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html'));
    } else {
        res.sendFile(path.join(__dirname, 'public', 'warga-dashboard.html'));
    }
});

app.get('/warga', (req, res) => {
    if (!req.session.userId) return res.redirect('/login');
    res.sendFile(path.join(__dirname, 'public', 'warga.html'));
});

app.get('/surat', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'surat.html'));
});

app.get('/ajukan-surat', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'ajukan-surat-fixed.html'));
});

app.get('/layanan', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'layanan.html'));
});

app.get('/profil', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'profil.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`
🚀 Server Desa Digital berjalan di: http://localhost:${PORT}

📊 Akun Default:

Admin:
├── Kepala Desa
│   ├── Username: kepala
│   └── Password: password123
├── Sekretaris
│   ├── Username: sekretaris
│   └── Password: password123
└── Kaur
    ├── Username: kaur
    └── Password: password123

Warga:
├── Username: warga01 (Ahmad Santoso)
│   └── Password: password123
└── Username: warga02 (Siti Nurhaliza)
    └── Password: password123

📖 Halaman:
├── Beranda: http://localhost:${PORT}/
├── Login: http://localhost:${PORT}/login
├── Register: http://localhost:${PORT}/register
├── Ajukan Surat: http://localhost:${PORT}/ajukan-surat
├── Profil Desa: http://localhost:${PORT}/profil
└── Layanan: http://localhost:${PORT}/layanan

🔐 Dashboard:
├── Admin: http://localhost:${PORT}/admin-dashboard
└── Warga: http://localhost:${PORT}/warga-dashboard
    `);
});