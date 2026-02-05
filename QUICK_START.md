# 🚀 QUICK START - Sistem Informasi Desa Digital

## ⚡ Mulai dalam 3 Langkah

### Step 1️⃣: Setup Database
```bash
cd server
node setup-db.js
```
**Hasil Diharapkan:**
```
✅ Database berhasil diinisialisasi!
🔑 Akun default: kepala / password123
```

### Step 2️⃣: Jalankan Server
```bash
npm start
# atau
node server.js
```
**Hasil Diharapkan:**
```
🚀 Server Desa Digital berjalan di: http://localhost:3000
```

### Step 3️⃣: Buka di Browser
- **Beranda:** http://localhost:3000
- **Ajukan Surat:** http://localhost:3000/ajukan-surat ✨ (PUBLIK, TIDAK ADA LOGIN)
- **Login Admin:** http://localhost:3000/login

---

## 🔑 Login Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | `kepala` | `password123` |
| Warga | `warga01` | `password123` |

---

## ✅ Checklist Verifikasi

### Sebelum Deployment:
- [ ] Database sudah diinisialisasi (`setup-db.js`)
- [ ] Server berjalan di port 3000
- [ ] Halaman ajukan surat ACCESSIBLE tanpa login
- [ ] Login admin berfungsi
- [ ] Form submit berhasil ke database

### Testing Form Ajukan Surat:
1. Buka http://localhost:3000/ajukan-surat
2. Isi formulir lengkap
3. Klik "Ajukan Surat"
4. Konfirmasi halaman success muncul dengan nomor tracking
5. Data tersimpan di database ✅

### Testing Login Admin:
1. Buka http://localhost:3000/login
2. Masukkan: `kepala` / `password123`
3. Klik "Masuk ke Sistem"
4. Redirect ke dashboard ✅

---

## 🐛 Troubleshooting Cepat

**"Port 3000 sudah digunakan"**
```bash
# Windows
taskkill /PID [PID_NUMBER] /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

**"Database error"**
```bash
# Reset database
node setup-db.js
```

**"Form tidak submit"**
- Cek developer console (F12)
- Pastikan server running
- Clear browser cache (Ctrl+Shift+Delete)

---

## 📊 API Endpoints (Untuk Testing)

### Public Endpoints (Tanpa Login)
```bash
# Ajukan surat baru
curl -X POST http://localhost:3000/api/surat \
  -H "Content-Type: application/json" \
  -d '{
    "jenis_surat":"Surat Keterangan Domisili",
    "nama_pemohon":"Ahmad",
    "nik_pemohon":"1234567890123456",
    "alamat_pemohon":"Jl. Merdeka No. 10",
    "keperluan":"Beasiswa"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"kepala","password":"password123"}'
```

### Admin Endpoints (Dengan Login)
```bash
# Ambil semua surat
curl http://localhost:3000/api/surat

# Update status surat
curl -X PUT http://localhost:3000/api/surat/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"Selesai","catatan":"Surat sudah jadi"}'
```

---

## 📁 Struktur File Penting

```
sistem-informasi-desa-digital/
├── server/
│   ├── server.js                    ← Main server
│   ├── setup-db.js                  ← Database setup
│   ├── package.json
│   ├── db.js                        ← Database config
│   ├── public/
│   │   ├── index.html               ← Beranda
│   │   ├── login.html               ← Login admin
│   │   ├── ajukan-surat-fixed.html  ← FORM PUBLIK ✨
│   │   └── dashboard.html           ← Dashboard admin
│   └── routes/
│       ├── auth.js                  ← Login/logout
│       ├── surat.js                 ← Surat endpoints
│       └── ...
├── database/
│   └── desa_digital.sql             ← Database schema
└── PERBAIKAN_DOKUMENTASI.md         ← Dokumentasi lengkap
```

---

## 🎯 Fitur Utama

✅ **Halaman Ajukan Surat (PUBLIC)**
- Dapat diakses oleh siapa saja
- Tidak memerlukan login
- Form langsung tersimpan ke database

✅ **System Login Admin**
- Username: `kepala` / `sekretaris` / `kaur`
- Password untuk semua: `password123`
- Session management

✅ **Dashboard Admin**
- View statistik surat
- Manage status pengajuan
- Protected route

✅ **API Backend**
- RESTful API
- Database integration
- User authentication

---

## 📞 Informasi Database

**Database Name:** `desa_digital`  
**Host:** `localhost`  
**User:** `root`  
**Password:** (kosong)  

**Tables:**
- `users` - User accounts
- `surat` / `pengajuan_surat` - Surat submissions
- `warga` - Residents
- `jenis_surat` - Jenis surat
- `profil_desa` - Desa info

---

## 🎬 Demo Flow

### Flow 1: Ajukan Surat (Publik)
```
Buka /ajukan-surat 
  ↓
Isi form surat
  ↓
Click "Ajukan"
  ↓
API POST /api/surat
  ↓
Data simpan ke database
  ↓
Success page dengan tracking number ✅
```

### Flow 2: Admin Review
```
Login dengan kepala/password123
  ↓
Lihat dashboard
  ↓
View surat yang masuk
  ↓
Update status menjadi "Selesai"
  ↓
Warga dapat notifikasi ✅
```

---

## 💡 Tips Produktivitas

1. **Develop Mode**
   ```bash
   npm install -g nodemon
   npm run dev  # Auto restart on file changes
   ```

2. **Database Debug**
   ```bash
   mysql -u root -D desa_digital
   SELECT * FROM surat;
   SELECT * FROM users;
   ```

3. **Server Logs**
   ```bash
   # Linux/Mac
   npm start 2>&1 | tee server.log
   ```

---

**Status:** ✅ Ready untuk Production  
**Last Update:** 5 Feb 2026  
**Version:** 1.0.0
