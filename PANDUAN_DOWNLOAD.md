# 🎯 PANDUAN PENGGUNAAN - FITUR DOWNLOAD DOKUMEN

**Version:** 1.0  
**Status:** ✅ Live & Ready to Use  
**Date:** February 5, 2026

---

## 📖 DAFTAR ISI

1. [Quick Start](#-quick-start)
2. [Admin - Upload Dokumen](#-admin--upload-dokumen)
3. [Warga - Download Dokumen](#-warga--download-dokumen)
4. [Troubleshooting](#-troubleshooting)

---

## 🚀 Quick Start

### Server Sudah Running?
```bash
# Check if port 3000 is listening
netstat -ano | findstr ":3000"

# Output should show:
# TCP    0.0.0.0:3000           0.0.0.0:0              LISTENING       [PID]
```

### Database Sudah Setup?
```bash
# Run once untuk setup/reset database
cd server
node setup-db.js
```

### Mulai Server
```bash
cd server
npm start

# Akan menjalankan di http://localhost:3000
```

---

## 👨‍💼 ADMIN - Upload Dokumen

### Step 1: Login Admin
```
URL: http://localhost:3000/login.html

Credentials (pilih salah satu):
├─ Username: kepala       → Password: password123
├─ Username: sekretaris   → Password: password123
└─ Username: kaur         → Password: password123
```

### Step 2: Ke Admin Dashboard
```
Setelah login, akan otomatis redirect ke:
http://localhost:3000/admin-dashboard.html
```

### Step 3: Kelola Pengajuan Surat
```
1. Lihat tab "Pengajuan Surat" (paling atas)
2. Ada daftar surat dari warga
3. Find "Lihat" button pada surat pilihan
4. Klik "Lihat" → Modal akan terbuka
```

### Step 4: Upload Dokumen di Modal
```
Detail Modal akan menampilkan:
┌──────────────────────────────┐
│ Detail Surat #1              │
├──────────────────────────────┤
│ ID Pengajuan: #1             │
│ Nama: Ahmad Santoso          │
│ Status: Diproses             │
│ ...                          │
├──────────────────────────────┤
│ 📄 Manajemen Dokumen         │
│                              │
│ ┌─────────────────────────┐  │
│ │ Pilih file...           │  │
│ ├─────────────────────────┤  │
│ │ 📤 Upload               │  │
│ │ (atau)                  │
│ │ ⬇️ Download             │  │
│ └─────────────────────────┘  │
└──────────────────────────────┘
```

### Step 5: Pilih & Upload File
```
1. Klik input file → Pilih dokumen
   - Supported: PDF, DOC, DOCX
   - Max size: 5 MB
   
2. Contoh file yang valid:
   ✅ dokumen_surat.pdf (2MB)
   ✅ surat_usaha.docx (800KB)
   ✅ kelahiran.doc (1MB)
   
   ❌ dokumen.exe (format invalid)
   ❌ file.pdf (6MB) - terlalu besar
   ❌ image.jpg (format invalid)

3. Klik "📤 Upload" button
   - File akan terupload
   - Database akan update
   - Modal akan refresh otomatis
```

### Step 6: Verifikasi Upload Sukses
```
✅ Download button akan muncul ("⬇️ Download Dokumen")
✅ Success message akan ditampilkan
✅ File visible di folder: server/public/uploads/surat/
```

---

## 👤 WARGA - Download Dokumen

### Metode 1: Via Tracking Page (RECOMMENDED)

#### Step 1: Buka Tracking Page
```
URL: http://localhost:3000/lacak-surat.html
(ATAU access dari: index.html → Layanan → Lacak Surat)

🔍 Halaman yang akan terbuka:
┌──────────────────────────────┐
│       🔍 Lacak Surat         │
│  Masukkan nomor pengajuan    │
│                              │
│ ┌─────────────────────────┐  │
│ │ ID Pengajuan: [ 1    ]  │  │
│ │                         │  │
│ │ [📋 Cari]              │  │
│ └─────────────────────────┘  │
└──────────────────────────────┘
```

#### Step 2: Masukkan ID Surat
```
1. Input field: Masukkan nomor pengajuan
   (Contoh: 1, 2, 3, dll)

2. Tekan tombol "Cari" atau Enter
   - Sistem akan fetch data
   - Detail surat akan ditampilkan
```

#### Step 3: Lihat Status & Download
```
Hasil pencarian akan menampilkan:
┌──────────────────────────────┐
│ ID Pengajuan: #1             │
│ Nama: Ahmad Santoso          │
│ Email: ahmad@email.com       │
│ Jenis: Surat Domisili        │
│ Status: [🟢 Selesai]         │
├──────────────────────────────┤
│ ⏱️ Riwayat Proses            │
│ ✓ Selesai                   │
│   Rabu, 5 Februari 2026      │
├──────────────────────────────┤
│ 📥 [Download Dokumen]        │  ← Klik untuk download
│ 🔄 [Cari Lagi]              │
└──────────────────────────────┘
```

#### Step 4: Download File
```
1. Klik "📥 Download Dokumen"
   - File akan otomatis download
   - Nama file: dokumen_surat.pdf (atau nama original)

2. File tersimpan di:
   Windows: Downloads\dokumen_surat.pdf
   Mac:     ~/Downloads/dokumen_surat.pdf
   Linux:   ~/Downloads/dokumen_surat.pdf

3. Buka file untuk verifikasi
   - Pastikan bukan blank/corrupted
   - Pastikan konten benar
```

### Metode 2: Via Admin Dashboard (Jika Login)

```
1. Login ke admin dashboard
2. Tab "Pengajuan Surat" → Lihat detail surat Anda
3. Scroll ke "Manajemen Dokumen"
4. Klik "⬇️ Download"
5. File akan download
```

---

## ✅ CHECKLIST SUKSES IMPLEMENTASI

### Admin Section ✅
- [x] Dapat upload file di detail modal
- [x] Input file tervalidasi (type, size)
- [x] Dokumen tersimpan di server
- [x] Database updated dengan filename
- [x] Download button muncul setelah upload
- [x] Error message jika ada masalah

### Public Tracking ✅
- [x] Lacak-surat.html page tersedia
- [x] Dapat input ID pengajuan
- [x] Detail surat ditampilkan
- [x] Download button muncul jika file ready
- [x] File dapat didownload tanpa login
- [x] Beautiful UI dengan status badges

### Security ✅
- [x] Hanya admin yang bisa upload
- [x] File type divalidasi (whitelist)
- [x] File size dibatasi (5MB max)
- [x] File disimpan dengan nama unik
- [x] Directory permission optimal
- [x] Safe file streaming

---

## 🐛 Troubleshooting

### ❌ "File tidak diunggah"
**Penyebab:** Input file kosong
**Solusi:** 
```
1. Klik input file
2. Pilih file dari computer
3. Pastikan file terlihat di field
4. Klik Upload
```

### ❌ "Hanya file PDF, DOC, DOCX yang diizinkan"
**Penyebab:** Format file tidak didukung
**Solusi:**
```
✅ Supported: .pdf, .doc, .docx
❌ Not supported: .exe, .jpg, .txt, .xlsx

Convert jika perlu:
- Word → Save as .docx
- Image → Convert ke PDF
```

### ❌ "File terlalu besar (maksimal 5MB)"
**Penyebab:** File size > 5MB
**Solusi:**
```
1. Compress file:
   - ZIP the document
   - Use PDF compression tool
   
2. Alternative:
   - Split dokumen jadi 2 file
   - Upload dalam parts
```

### ❌ "Pengajuan surat tidak ditemukan"
**Penyebab:** ID surat tidak valid
**Solusi:**
```
1. Pastikan ID benar
2. Check di database: SELECT * FROM pengajuan_surat
3. Gunakan ID dari tabel (bukan nama pemohon)
4. ID harus integer positif (1, 2, 3, ...)
```

### ❌ "Dokumen belum tersedia"
**Penyebab:** Admin belum upload dokumen
**Solusi:**
```
1. Contact admin untuk upload
2. Tunggu hingga status = "Selesai"
3. Coba lagi setelah 1-2 jam
4. Check status di tracking page
```

### ❌ Download button tidak muncul
**Penyebab:** File belum diupload ATAU status ≠ selesai
**Solusi:**
```
1. Check status surat:
   - Pending = Admin belum proses
   - Diproses = Ongoing
   - Selesai = File ready ✓
   - Ditolak = Rejected

2. Minta admin upload file:
   - Admin → Detail → Upload
   
3. Cek admin dashboard:
   - Lihat apakah file sudah ada
```

### ❌ Download file corrupted/blank
**Penyebab:** File tidak tersimpan dengan benar
**Solusi:**
```
1. Admin re-upload:
   - Delete dari server: uploads/surat/[filename]
   - Upload ulang file
   
2. Check server logs:
   - Look for upload errors
   - Check disk space

3. Manual file check:
   - Navigate to server/public/uploads/surat/
   - Verify file exists & readable
```

### 📁 File Sudah Upload, Tapi Tidak Terlihat
**Solusi:**
```
1. Refresh page (F5)
2. Close & reopen modal
3. Logout & login kembali
4. Restart server: npm start
5. Check database:
   SELECT * FROM pengajuan_surat WHERE id = [ID];
```

---

## 📊 DATABASE VERIFICATION COMMANDS

Jika ada issue, check database:

```sql
-- Check all surat & files
SELECT id, nama_pemohon, status, file_surat, file_name 
FROM pengajuan_surat;

-- Check specific surat
SELECT * FROM pengajuan_surat WHERE id = 1;

-- Count files
SELECT COUNT(*) as total_files FROM pengajuan_surat 
WHERE file_surat IS NOT NULL;

-- List all files
SELECT file_surat, file_name, status 
FROM pengajuan_surat 
WHERE file_surat IS NOT NULL
ORDER BY id DESC;
```

---

## 📞 QUICK REFERENCE

| Feature | URL | Access |
|---------|-----|--------|
| **Admin Dashboard** | /admin-dashboard.html | Login Required |
| **Public Tracking** | /lacak-surat.html | No Login |
| **Upload Button** | Detail Modal | Admin Only |
| **Download Option** | Tracking / Detail | Public |
| **Upload Folder** | /uploads/surat/ | Server Side |

---

## 🎉 KESUKSESAN!

Jika semua steps berhasil:
✅ File terupload ke server
✅ Database updated
✅ Warga dapat tracking & download
✅ Sistem ready untuk production

**Congratulations! Download Dokumen Feature is READY! 🚀**

---

**Support:** Jika ada pertanyaan, refer ke DOWNLOAD_DOKUMEN.md untuk detai teknis.
