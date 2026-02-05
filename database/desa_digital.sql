-- database/desa_digital.sql
CREATE DATABASE IF NOT EXISTS desa_digital;
USE desa_digital;

-- Table Users
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nama_lengkap VARCHAR(100) NOT NULL,
  nik VARCHAR(16),
  role ENUM('kepala_desa', 'sekretaris', 'kaur', 'warga') NOT NULL,
  email VARCHAR(100),
  telepon VARCHAR(15),
  alamat TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table Warga (Penduduk)
CREATE TABLE IF NOT EXISTS warga (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  nik VARCHAR(16) UNIQUE NOT NULL,
  alamat TEXT NOT NULL,
  telepon VARCHAR(15),
  email VARCHAR(100),
  status_keluarga ENUM('kepala_keluarga', 'istri', 'anak', 'lainnya'),
  pekerjaan VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table Jenis Surat
CREATE TABLE IF NOT EXISTS jenis_surat (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_surat VARCHAR(100) NOT NULL,
  deskripsi TEXT,
  persyaratan TEXT,
  biaya INT DEFAULT 0,
  waktu_proses INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table Pengajuan Surat
CREATE TABLE IF NOT EXISTS pengajuan_surat (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  warga_id INT,
  jenis_surat_id INT,
  nama_pemohon VARCHAR(100) NOT NULL,
  email_pemohon VARCHAR(100),
  telepon_pemohon VARCHAR(15),
  keperluan TEXT,
  status ENUM('pending', 'diproses', 'selesai', 'ditolak') DEFAULT 'pending',
  catatan TEXT,
  file_surat VARCHAR(255),
  file_name VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (warga_id) REFERENCES warga(id) ON DELETE SET NULL,
  FOREIGN KEY (jenis_surat_id) REFERENCES jenis_surat(id) ON DELETE SET NULL
);

-- Table Galeri Desa
CREATE TABLE IF NOT EXISTS galeri_desa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(100) NOT NULL,
  deskripsi TEXT,
  foto VARCHAR(255) NOT NULL,
  kategori VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table Profil Desa
CREATE TABLE IF NOT EXISTS profil_desa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_desa VARCHAR(100) NOT NULL,
  kecamatan VARCHAR(100),
  kabupaten VARCHAR(100),
  provinsi VARCHAR(100),
  luas_wilayah VARCHAR(50),
  jumlah_penduduk INT,
  kepala_desa VARCHAR(100),
  sekretaris_desa VARCHAR(100),
  kontak_desa VARCHAR(15),
  email_desa VARCHAR(100),
  deskripsi TEXT,
  potensi_wisata TEXT,
  potensi_umkm TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  judul VARCHAR(100),
  pesan TEXT,
  tipe ENUM('info', 'warning', 'success', 'danger'),
  `read` TINYINT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert default users (password: password123)
INSERT INTO users (username, password, nama_lengkap, nik, role, email, telepon, alamat) VALUES
('kepala', 'password123', 'Bapak Agus Santoso', '1234567890123456', 'kepala_desa', 'kepala@desa.id', '081234567890', 'Jl. Kepala Desa No. 1'),
('sekretaris', 'password123', 'Ibu Siti Rahayu', '1234567890123457', 'sekretaris', 'sekretaris@desa.id', '081234567891', 'Jl. Sekretaris No. 2'),
('kaur', 'password123', 'Bapak Herawan', '1234567890123458', 'kaur', 'kaur@desa.id', '081234567892', 'Jl. Kaur No. 3'),
('warga01', 'password123', 'Ahmad Santoso', '1234567890123459', 'warga', 'ahmad@email.com', '081234567893', 'Jl. Merdeka No. 10'),
('warga02', 'password123', 'Siti Nurhaliza', '1234567890123460', 'warga', 'siti@email.com', '081234567894', 'Jl. Islam No. 20');

-- Insert default warga
INSERT INTO warga (nama, nik, alamat, telepon, email, status_keluarga, pekerjaan) VALUES
('Ahmad Santoso', '1234567890123459', 'Jl. Merdeka No. 10', '081234567893', 'ahmad@email.com', 'kepala_keluarga', 'Petani'),
('Siti Nurhaliza', '1234567890123460', 'Jl. Islam No. 20', '081234567894', 'siti@email.com', 'istri', 'Pedagang'),
('Budi Hartono', '1234567890123461', 'Jl. Sudirman No. 15', '081234567895', 'budi@email.com', 'kepala_keluarga', 'Karyawan'),
('Dewi Lestari', '1234567890123462', 'Jl. Gajah Mada No. 25', '081234567896', 'dewi@email.com', 'istri', 'Guru'),
('Rudi Prayogo', '1234567890123463', 'Jl. Diponegoro No. 30', '081234567897', 'rudi@email.com', 'kepala_keluarga', 'Buruh');

-- Insert jenis surat
INSERT INTO jenis_surat (nama_surat, deskripsi, persyaratan, biaya, waktu_proses) VALUES
('Surat Keterangan Domisili', 'Surat keterangan tempat tinggal di wilayah desa', 'KTP, KK, Surat permohonan', 0, 1),
('Surat Keterangan Usaha', 'Surat untuk mendukung perizinan usaha', 'KTP, Surat permohonan dari calon pengusaha', 50000, 2),
('Surat Kelahiran', 'Surat keterangan kelahiran warga', 'Akta lahir, KTP orang tua', 0, 1),
('Surat Kematian', 'Surat keterangan kematian warga', 'Akta kematian, KTP keluarga', 0, 1),
('Surat Izin Keramaian', 'Surat izin untuk acara keramaian/pesta', 'KTP, Surat permohonan, Lampiran acara', 100000, 3),
('Surat Keterangan Belum Menikah', 'Surat untuk urusan administrasi pribadi', 'KTP, Surat permohonan', 0, 1);

-- Insert profil desa
INSERT INTO profil_desa (nama_desa, kecamatan, kabupaten, provinsi, luas_wilayah, jumlah_penduduk, kepala_desa, sekretaris_desa, kontak_desa, email_desa, deskripsi, potensi_wisata, potensi_umkm) VALUES
('Desa Makmur Digital', 'Kecamatan Sejahtera', 'Kabupaten Palangka Raya', 'Kalimantan Tengah', '250 hektar', 4250, 'Bapak Agus Santoso', 'Ibu Siti Rahayu', '081234567890', 'info@desamakmur.id', 'Desa yang mengembangkan sistem informasi digital untuk kemudahan pelayanan publik kepada warga.', 'Air Terjun Alam, Perkebunan Organik, Homestay Tradisional, Taman Bunga Langka', 'Kerajinan Bambu, Produk Madu Organik, Makanan Tradisional, Anyaman Rotan');