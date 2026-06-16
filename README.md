# T-Medic Healthcare System

**T-Medic** merupakan platform sistem informasi layanan kesehatan (*Healthcare System*) berbasis web yang dikembangkan menggunakan arsitektur modern dengan pemisahan penuh antara **Frontend (React + Vite)** dan **Backend (Express.js)**. Sistem ini terintegrasi dengan **Supabase** sebagai basis data sekaligus penyedia layanan autentikasi pengguna.

Platform ini dirancang untuk menyediakan solusi layanan kesehatan digital secara menyeluruh (*end-to-end*), mulai dari registrasi multi-role (*Pasien, Dokter, dan Admin*), pengajuan verifikasi dokter baru, konsultasi medis daring melalui fitur *chat* interaktif, pemberian resep digital, transaksi *e-commerce* farmasi, hingga penyajian laporan analitik untuk administrator.

---

# 🚀 Fitur Utama Sistem

## 1. Manajemen Autentikasi & Profil (Multi-Role)

### Sistem Login dan Registrasi Berbasis Role

Sistem menerapkan pembagian hak akses secara ketat berdasarkan tiga jenis pengguna utama, yaitu:

* **Patient (Pasien)**
* **Doctor (Dokter)**
* **Admin**

Setiap role memiliki akses dan fitur yang berbeda sesuai kebutuhan operasional masing-masing.

### Sistem Autentikasi Aman

Keamanan autentikasi diterapkan menggunakan **JSON Web Token (JWT)** yang dikombinasikan dengan sistem keamanan bawaan **Supabase**, sehingga sesi pengguna tetap aman dan terproteksi.

### Pengelolaan Profil Pengguna

Setiap pengguna dapat memperbarui informasi profil pribadi serta melihat riwayat aktivitas medis secara berkala.

---

## 2. Dashboard Pasien (Patient Dashboard)

### Pencarian Dokter & Janji Konsultasi

Pasien dapat mencari dokter aktif berdasarkan spesialisasi tertentu serta melakukan pemesanan layanan konsultasi medis.

### Konsultasi Chat (*Telemedicine*)

Pasien dapat berinteraksi langsung dengan dokter melalui fitur *real-time chat* untuk melakukan konsultasi terkait gejala atau kondisi kesehatan.

### Apotek & E-Commerce Obat

Pengguna dapat:

* Menjelajahi katalog obat
* Menambahkan produk ke keranjang (*cart*)
* Melakukan pemesanan obat
* Mengunggah bukti pembayaran

---

## 3. Dashboard Dokter (Doctor Dashboard)

### Pengajuan Verifikasi Dokter

Calon dokter dapat mengajukan permohonan akun medis dengan mengunggah data pendukung untuk diverifikasi oleh administrator.

### Manajemen Konsultasi Pasien

Dokter dapat menerima permintaan konsultasi pasien dan masuk ke ruang percakapan aktif untuk memberikan layanan medis.

### Rekam Medis & Resep Digital

Dokter dapat mengisi hasil diagnosis pasien serta memberikan resep obat secara digital setelah sesi konsultasi selesai.

---

## 4. Dashboard Admin (Admin Dashboard)

### Verifikasi Dokter

Administrator memiliki wewenang untuk:

* Meninjau pengajuan dokter
* Menyetujui pendaftaran
* Menolak permohonan yang tidak memenuhi syarat

### Manajemen Inventaris Obat

Admin dapat melakukan operasi **CRUD (Create, Read, Update, Delete)** terhadap data obat pada sistem.

### Validasi Transaksi

Administrator dapat melakukan verifikasi pembayaran untuk:

* Konsultasi medis
* Pembelian obat
* Transaksi pengguna lainnya

### Laporan Analitik

Dashboard admin menyediakan laporan berbentuk tabel yang berisi:

* Total pendapatan
* Jumlah pengguna
* Riwayat transaksi
* Rekapitulasi laporan keuangan

---

# 🛠️ Arsitektur Teknologi & Dependensi

Proyek ini menggunakan arsitektur modular terpisah (*Decoupled Architecture*) untuk meningkatkan skalabilitas, maintainability, dan keamanan sistem.

## Backend (`/backend`)

* **Express.js**
  Framework Node.js untuk menangani *routing* serta pengelolaan REST API.

* **@supabase/supabase-js**
  Digunakan untuk menghubungkan aplikasi dengan database PostgreSQL Supabase.

* **jsonwebtoken & bcryptjs**
  Digunakan untuk pembuatan token autentikasi JWT dan enkripsi kata sandi pengguna.

* **cors & dotenv**
  Berfungsi untuk mengatur keamanan *cross-origin request* serta konfigurasi *environment variables*.

---

## Frontend (`/frontend`)

* **React 18 & Vite**
  Digunakan untuk membangun antarmuka pengguna (*User Interface*) dengan performa tinggi.

* **React Router DOM v6**
  Mengatur navigasi halaman dan proteksi rute (*Route Guard*).

* **Axios**
  Digunakan untuk komunikasi HTTP antara frontend dan backend.

* **Tailwind CSS v3**
  Framework CSS berbasis utilitas untuk membangun tampilan yang modern dan responsif.

---

# 📂 Struktur Direktori Utama

```text
UAS-REACT-LANJUTAN/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Logika pemrosesan data
│   │   ├── middleware/       # Middleware JWT & Error Handler
│   │   ├── routes/           # Definisi endpoint REST API
│   │   ├── utils/            # Konfigurasi Supabase & helper function
│   │   └── app.js            # Entry point server backend
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Admin/
│   │   │   ├── Chat/
│   │   │   ├── Doctor/
│   │   │   ├── Patient/
│   │   │   └── layout/
│   │   ├── contexts/         # Global state management
│   │   ├── hooks/            # Custom React Hooks
│   │   ├── pages/            # Halaman utama aplikasi
│   │   ├── utils/            # Konfigurasi Axios
│   │   ├── App.jsx           # Routing aplikasi
│   │   └── main.jsx          # Entry point React
│   ├── package.json
│   └── vite.config.js
```

---

# ⚙️ Cara Instalasi & Menjalankan Aplikasi

Pastikan perangkat telah terinstal **Node.js versi LTS terbaru** serta package manager **pnpm** (atau dapat menggunakan `npm`).

## Langkah 1 — Clone Repository

```bash
git clone <url-repository-anda>
cd UAS-REACT-LANJUTAN
```

---

## Langkah 2 — Menjalankan Backend

### 1. Masuk ke Folder Backend

```bash
cd backend
```

### 2. Instal Dependensi

Jalankan perintah berikut untuk menginstal seluruh package yang dibutuhkan:

```bash
pnpm install
```

### 3. Konfigurasi Environment Variable

Buat file `.env` pada folder `/backend`, kemudian tambahkan konfigurasi berikut:

```env
PORT=5000
SUPABASE_URL=https://proyek-supabase-anda.supabase.co
SUPABASE_ANON_KEY=kunci-anon-supabase-anda
JWT_SECRET=kunci-rahasia-jwt-anda
```

### 4. Jalankan Server Backend

Gunakan perintah berikut untuk menjalankan server dalam mode pengembangan:

```bash
pnpm run dev
```

Server backend akan berjalan pada:

```text
http://localhost:5000
```

Saat pertama kali dijalankan, sistem akan secara otomatis membuat akun administrator default.

---

## Langkah 3 — Menjalankan Frontend

### 1. Buka Terminal Baru dan Masuk ke Folder Frontend

```bash
cd ../frontend
```

### 2. Instal Dependensi

```bash
pnpm install
```

### 3. Konfigurasi Environment Variable

Buat file `.env` pada folder `/frontend`, lalu tambahkan konfigurasi berikut:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Jalankan Aplikasi Frontend

```bash
pnpm run dev
```

Aplikasi frontend akan berjalan pada alamat:

```text
http://localhost:5173
```

Buka alamat tersebut melalui browser untuk mulai menggunakan sistem **T-Medic**.

---

# 🛑 Endpoint API Utama

Backend menyediakan beberapa kelompok endpoint API sebagai berikut:

* **`/api/auth`**
  Menangani proses registrasi, login, serta validasi autentikasi pengguna.

* **`/api/profiles`**
  Digunakan untuk pengelolaan data profil pengguna.

* **`/api/doctors`** & **`/api/doctor-applications`**
  Mengelola data dokter aktif serta proses pengajuan verifikasi dokter baru.

* **`/api/consultations`** & **`/api/chat`**
  Menangani sesi konsultasi medis dan komunikasi chat antara pasien dengan dokter.

* **`/api/medicines`**
  Menyediakan data katalog obat pada sistem apotek digital.

* **`/api/orders`**, **`/api/payments`**, & **`/api/consultation-payments`**
  Mengelola transaksi pembelian obat dan pembayaran konsultasi medis.

* **`/api/reports`**
  Menyediakan data laporan analitik untuk kebutuhan administrator.

---

# 👥 Informasi Proyek

Proyek ini dikembangkan sebagai bagian dari pemenuhan tugas **Ujian Akhir Semester (UAS) Mata Kuliah React Lanjutan**.

**Hak Cipta © 2026 T-Medic Healthcare Team. Seluruh hak dilindungi.**
