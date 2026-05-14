# bilas.in — Laundry Management SaaS (Production-Grade)

Sistem Manajemen Laundry berbasis **Next.js 15 App Router** berstandar **SaaS startup modern tahun 2026** yang dirancang khusus untuk usaha skala kecil-menengah. 

Aplikasi ini mengusung estetika antarmuka premium (glassmorphism, Framer Motion, TailwindCSS kustom) serta arsitektur penyimpanan *Edge-Safe JSON Persistent* yang sepenuhnya siap beralih ke basis data relasional (SQL/PostgreSQL) di masa depan.

---

## 🌟 Fitur Unggulan

1. **Desain Premium & Responsive UX**
   - Dilengkapi tema warna terkurasi dengan dukungan fitur **Dark Mode** & **Light Mode** secara mulus.
   - Efek mikro-animasi pada setiap interaksi penting menggunakan **Framer Motion**.
   - Dasbor analitik berbasis **Recharts** untuk melacak tren pendapatan maupun volume order sepekan secara instan.

2. **Storage Adapter Tangguh di Vercel**
   - Menggunakan abstraksi layer adapter penyimpanan kustom yang dioptimalkan untuk *Serverless/Edge Functions*.
   - Otomatis beralih ke mode persisten sementara di `/tmp` pada lingkungan *read-only* Vercel demi menjamin kelancaran penulisan data transaksi.
   - Mekanisme penulisan atomik untuk menghindari korupsi berkas saat antrean tinggi.

3. **Sistem Manajemen Order Komprehensif**
   - **Reaktivitas Instan:** Perhitungan otomatis subtotal biaya pesanan secara langsung ketika bobot cucian atau opsi layanan berganti.
   - **Cetak Struk Thermal:** Mode pratinjau struk khusus berukuran 58mm yang terintegrasi secara natif dengan *print layout* di peramban web.
   - **Pembaruan Optimistik (*Optimistic UI*):** Perubahan status operasional langsung terpantul pada antarmuka tanpa perlu menunggu respons jaringan selesai.

4. **Pembukuan Keuangan & Direktori Pelanggan VIP**
   - Distribusi otomatis persentase beban pengeluaran operasional (listrik, air, gaji, sabun, dsb.) menggunakan diagram pie interaktif.
   - Peringkat loyalitas pelanggan **VIP** berdasarkan total akumulasi kontribusi belanja tertinggi sepanjang masa.

5. **Sistem Ekspor Multi-Format**
   - Ekspor laporan neraca dalam satu ketukan ke format **CSV**, **Excel (tabel HTML `.xls`)**, **JSON**, dan cetak **PDF**.

6. **Jalan Pintas Global (*Keyboard Shortcuts*)**
   - Tekan kombinasi **`Ctrl + K`** atau **`Cmd + K`** kapan saja untuk langsung memunculkan formulir order kilat tanpa navigasi manual.

---

## 🛠️ Stack Teknologi

- **Kerangka Kerja:** Next.js 15/16 (App Router) + TypeScript Strict Mode
- **Sistem Desain & Gaya:** TailwindCSS v4, shadcn/ui inspired primitives, class-variance-authority, clsx, tailwind-merge
- **Ikonografi & Animasi:** Lucide React, Framer Motion
- **Manajemen State Klien:** Zustand v5 (Persist middleware)
- **Validasi & Formulir:** React Hook Form, Zod v4
- **Visualisasi Data:** Recharts, TanStack Table v8

---

## 🚀 Panduan Memulai Lokal

Ikuti langkah mudah di bawah ini untuk menjalankan sistem **bilas.in** di lingkungan pengembangan lokal Anda:

### 1. Klon & Pasang Dependensi
Pastikan Anda menggunakan Node.js v20+ atau yang lebih baru.
```bash
cd d:/project/bilas.in
npm install
```

### 2. Jalankan Server Pengembang
```bash
npm run dev
```
Buka peramban Anda dan akses tautan **`http://localhost:3000`**.

### 3. Kredensial Demo Akses
Sistem autentikasi telah diprakonfigurasi untuk memudahkan pengujian. Masuk menggunakan akun berikut:
- **Username:** `admin`
- **Password:** `admin123`

---

## 📁 Struktur Direktori Proyek

```text
bilas.in/
├── src/
│   ├── app/                    # Jalur Aplikasi Next.js (App Router)
│   │   ├── (auth)/             # Rute Autentikasi Klien
│   │   ├── (dashboard)/        # Dasbor, Order, Laporan, Keuangan
│   │   └── api/                # Rute API Backend Independen
│   ├── components/             # Kumpulan Komponen UI Murni & Layout
│   ├── features/               # Modul Fitur Kompleks (Orders, Finance, Reports)
│   ├── repositories/           # Layer Adapter Akses Data (JSON Storage)
│   ├── services/               # Layer Layanan Logika Bisnis Utama
│   ├── stores/                 # Penyimpanan State Klien (Zustand)
│   ├── types/                  # Definisi Tipe Statis & Skema Zod
│   └── utils/                  # Fungsi Pembantu Formatter (Rupiah, Tanggal)
├── data/                       # Penyimpanan Persisten JSON Lokal
└── README.md
```

---

## 🔒 Strategi Keamanan & Masa Depan

Sistem **bilas.in** menerapkan sanitasi ganda terhadap masukan kueri sebelum diproses oleh repositori untuk mencegah injeksi berbahaya. Apabila beban transaksi bisnis Anda bertumbuh eksponensial di masa depan, Anda cukup memodifikasi berkas **`src/repositories/storageAdapter.ts`** untuk menghubungkannya secara langsung ke konektor basis data **PostgreSQL** tanpa merusak antarmuka (*UI*) maupun logika layanan bisnis yang ada.

---
**Dibuat dengan ❤️ untuk Usaha Laundry Modern Indonesia tahun 2026.**
