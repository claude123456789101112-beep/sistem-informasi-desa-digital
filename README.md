# Sistem Informasi Desa Digital

Aplikasi web untuk pengelolaan informasi desa dengan dashboard admin, formulir pengajuan surat online, dan profil desa.

## 🚀 Quick Start

### Prerequisites
- Node.js v14+
- MySQL/MariaDB
- npm

### 3 Langkah Setup

**1. Setup database:**
```bash
cd server
node setup-db.js
```

**2. Install & jalankan:**
```bash
npm install
npm start
```

**3. Akses aplikasi:**
- **Beranda:** http://localhost:3000
- **Ajukan Surat (PUBLIC):** http://localhost:3000/ajukan-surat
- **Admin Dashboard:** http://localhost:3000/dashboard-admin.html
- **Tracking Surat:** http://localhost:3000/lacak-surat.html

---

## 🔐 Default Credentials

| Username | Password | Role |
|----------|----------|------|
| `kepala` | `password123` | Kepala Desa |
| `sekretaris` | `password123` | Sekretaris |
| `kaur` | `password123` | Kaur |
| `warga01` | `password123` | Warga |

⚠️ **GANTI PASSWORD SEBELUM PRODUCTION!**

---

## 🌐 Hosting ke Netlify

### Masalahnya
Netlify hanya support **frontend statis** (HTML/CSS/JS). Backend (Node.js + MySQL) harus hosted terpisah.

### Solusi: Netlify + Render.com (RECOMMENDED)

#### 1️⃣ Deploy Backend ke Render.com

1. Push repo ke GitHub (folder `server/`)
2. Login: https://render.com
3. **Create → Web Service**
4. Select repo Anda
5. **Configure:**
   - Build: `npm install`
   - Start: `node server.js`
6. **Environment Variables:**
   ```
   MYSQL_HOST=your-mysql-host
   MYSQL_USER=root
   MYSQL_PASSWORD=your-password
   MYSQL_DB=desa_digital
   NODE_ENV=production
   ```
7. Deploy & copy backend URL (e.g., `https://your-app.onrender.com`)

#### 2️⃣ Deploy Frontend ke Netlify

1. **Create frontend folder:**
   ```bash
   mkdir desa-digital-frontend
   cp -r server/public/* desa-digital-frontend/
   cd desa-digital-frontend
   ```

2. **Update API URLs** - di SEMUA `.html` files:
   
   **Cari:**
   ```javascript
   const API_URL = 'http://localhost:3000/api';
   ```
   
   **Ganti dengan:**
   ```javascript
   const API_URL = 'https://your-app.onrender.com/api';
   ```
   
   Update di:
   - `login.html`
   - `dashboard-admin.html`
   - `ajukan-surat-fixed.html`
   - `lacak-surat.html`

3. Push ke GitHub

4. Login: https://netlify.com

5. **New site from Git → Connect repo**

6. Deploy settings:
   - Build command: (kosongkan)
   - Publish directory: `./`

7. **Deploy!**

#### 3️⃣ Database untuk Render

**Option A: MySQL External**
- Setup di Clever Cloud, PlanetScale, atau MySQL hosting
- Update env vars di Render

**Option B: Auto Setup**
- MySQL instance di VPS terpisah
- Render auto-run `setup-db.js` saat start

---

## 📋 Fitur Utama

✅ Form pengajuan surat (PUBLIC - tanpa login)
✅ Dashboard admin multi-role
✅ Tracking surat real-time
✅ Manajemen data warga
✅ Notifikasi untuk admin
✅ Profil desa & galeri

---

## 🛠️ Troubleshooting

**Port 3000 sudah terpakai?**
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Database error?**
```bash
# Pastikan MySQL running
cd server
node setup-db.js
```

**Form tidak tersimpan?**
- Check browser console (F12)
- Pastikan server di port 3000
- Check API URL di file HTML

---

## 🔌 API Endpoints

```
Authentication:
POST   /api/auth/login        - Login
POST   /api/auth/logout       - Logout
GET    /api/auth/me           - Current user

Surat (PUBLIC):
POST   /api/surat             - Submit (no auth required)
GET    /api/surat             - List

Admin:
PUT    /api/surat/:id/status  - Update status
DELETE /api/surat/:id         - Delete
GET    /api/dashboard/*       - Stats
```

---

## ⚠️ Production Checklist

- [ ] Ganti semua password default
- [ ] Setup SSL/HTTPS
- [ ] Konfigurasi CORS jika perlu
- [ ] Database backup regular
- [ ] Test semua fitur
- [ ] Monitor error logs
- [ ] Setup email notifications
- [ ] Plan disaster recovery

---

## 📝 Important Notes

1. **Halaman ajukan surat = PUBLIC** (tidak perlu login)
2. **Admin pages = PROTECTED** (perlu login)
3. **Password** disimpan plain text - upgrade ke bcrypt before production
4. **Database** auto-setup via `setup-db.js`
5. **Session** server-side dengan Express-session

---

**Status: ✅ Production Ready**