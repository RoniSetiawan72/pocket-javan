# 🏦 Pocket Bank Apps

Pocket Bank Apps adalah aplikasi Single Page Application (SPA) perbankan digital modern yang memungkinkan nasabah mengelola rekening utama serta mengalokasikan dana ke dalam berbagai "Pocket" (kantong simpanan) khusus secara dinamis, layaknya platform *Neo-Banking* premium.

---

## 🛠️ Tech Stack

Aplikasi ini dibangun menggunakan kombinasi teknologi modern berskala enterprise untuk memastikan performa yang cepat, aman, dan antarmuka yang elegan.

### Backend & API (Core System)
* **Framework:** [Laravel 12](https://laravel.com/) (Robust PHP Framework)
* **Database:** MySQL / PostgreSQL
* **Autentikasi:** Laravel Sanctum (Token-based API Authentication)
* **Arsitektur:** RESTful API Backend

### Frontend (User Interface)
* **Library Utama:** [React.js](https://react.dev/) (v18+)
* **Build Tool & Compiler:** [Vite](https://vitejs.dev/) (Lightning-fast frontend tooling)
* **Routing:** React Router Dom (v6+)
* **HTTP Client:** Axios (Untuk komunikasi asynchronous ke API Laravel)
* **Desain & Styling:** Custom CSS Modern (Inter Font Family, Flexbox, Dynamic Grids, Premium Glassmorphism & Cards)

---

## ⚙️ Persyaratan Sistem (Prerequisites)

Sebelum memulai instalasi, pastikan perangkat Anda sudah terpasang:
* **PHP >= 8.2**
* **Composer**
* **Node.js >= 18.x & NPM**
* **Aplikasi Database Server** (MySQL / MariaDB / PostgreSQL)

---

## 🚀 Langkah Instalasi & Setup

Ikuti langkah-langkah di bawah ini untuk menjalankan proyek di lingkungan lokal (*development*):

### 1. Clone Repositori
```bash
git clone [https://github.com/username/pocket-bank.git](https://github.com/username/pocket-bank.git)
cd pocket-bank

# Instal dependensi PHP
composer install

# Salin file konfigurasi environment
cp .env.example .env

# Generate Application Key
php artisan key:generate

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=nama_database_kamu
DB_USERNAME=root
DB_PASSWORD=

# Pastikan URL dev server Vite sinkron (Menghindari masalah IPv6 [::1] 404)
VITE_DEV_SERVER_URL=[http://127.0.0.1:5173](http://127.0.0.1:5173)

# Jalankan migrasi untuk membuat tabel-tabel perbankan (users, pockets, transactions) beserta data uji coba awal:
php artisan migrate --seed

# Instal semua dependensi package Node.js yang dibutuhkan oleh sisi frontend:
npm install

# Aplikasi ini membutuhkan dua terminal aktif yang berjalan bersamaan di local environment Anda:
php artisan serve

npm run dev (untuk Frontend React)
