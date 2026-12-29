# Catat Cuan

**Catat Cuan** adalah aplikasi pencatatan keuangan pribadi berbasis **Progressive Web App (PWA)** yang ringan, cepat, *offline-first*, dan mendukung penyimpanan lokal langsung di perangkat pengguna menggunakan **IndexedDB**.

## Fitur Utama

* **Beranda (Compact & Balanced)**

  * Header profil kompak dengan tombol ganti mode tema dan notifikasi.

  * **Hero Card Total Saldo** lengkap dengan tombol sembunyikan saldo, ringkasan dompet aktif, indikator tren bulanan, serta akses cepat **Pengeluaran** (kiri) dan **Pemasukan** (kanan).

  * Grid **Aksi Cepat** 4 kolom (**Transfer**, **Tagihan**, **Tabungan**, dan **Top Up**).

  * Strip horizontal **Dompet Saya** bergaya *Mini Fintech Card Slides* (`scroll-snap`, ikon tipe dompet, nomor akun tersamarkan `••••`, dan nominal saldo penuh).

  * **Transaksi Terbaru (Grouped by Date)** yang terkelompok rapi per tanggal (`Hari Ini — ...`, `Kemarin — ...`, `DD MMM`) dilengkapi *badge pill* nama dompet.

* **Manajemen Dompet & Transaksi**

  * Mendukung kategori **Bank**, **E-Wallet**, dan **Tunai**.

  * Pencatatan **Pemasukan**, **Pengeluaran**, dan **Transfer** antar dompet.

  * **Input Nominal Format Mata Uang Otomatis** (`35000` otomatis menjadi `35.000`) dengan keypad numerik di perangkat mobile, sementara data tetap disimpan sebagai angka murni (`number`) di IndexedDB.

* **Statistik & Riwayat**

  * Ringkasan arus kas bulanan, grafik statistik, dan riwayat transaksi lengkap dengan filter.

* **Keamanan & Privasi**

  * Kunci aplikasi menggunakan **PIN 6 digit**, opsi **Kunci Otomatis**, dan fallback **Biometrik (WebAuthn)**.

  * Data tersimpan lokal di browser/perangkat (tanpa server eksternal).

  * Fitur **Export / Import Backup JSON** dan **Hapus Data Aplikasi** (otomatis mengarahkan ke halaman **Setup Awal** layar penuh).

* **Tampilan & Pengalaman Pengguna (UX)**

  * Mendukung **Light & Dark Mode** dengan **4 tema warna aksen** (*Indigo*, *Rose*, *Sunset*, dan *Midnight*).

  * Navigasi bawah (`.bottom-nav`) dengan indikator kapsul geser halus (*sliding pill indicator*).

  * Notifikasi toast **Compact Pill** flat minimalis di tengah atas yang selalu tampil di depan modal/overlay.

  * Halaman **Setup Awal** *full-screen* (non-modal) yang bersih.

## Teknologi

* **Frontend:** HTML5, CSS3 (Custom Properties / Flat Minimalist UI), Vanilla JavaScript

* **Penyimpanan:** IndexedDB (`local-first`)

* **PWA:** Service Worker (`sw.js`) dengan *cache busting* otomatis (`updateViaCache: 'none'`, versioning `CACHE_NAME` & query string `?v=`)

* **Keamanan:** WebAuthn API (Biometrik) & PIN 6-digit

* **Ikon:** Lucide Icons

## Cara Menggunakan Secara Lokal

1. *Clone* repositori ini:

   ```
   git clone <url-repo-kamu>
   cd <nama-folder-repo>
   
   ```

2. Jalankan dengan server lokal (diperlukan agar Service Worker dan WebAuthn berjalan normal), misalnya menggunakan ekstensi **Live Server** di VS Code atau:

   ```
   npx serve .
   
   ```

3. Buka di browser, lalu lengkapi halaman **Setup Awal** atau gunakan fitur **Import Backup JSON** untuk langsung memuat data.

## Struktur File Utama

* `index.html` — Struktur halaman, navigasi, modal, dan form Setup Awal.

* `styles.css` — Tema Light/Dark, 4 palet warna aksen, layout responsif mobile-first, dan animasi transisi.

* `app.js` — Logika aplikasi, rendering UI, IndexedDB, WebAuthn, format mata uang, dan manajemen state.

* `sw.js` — Service Worker untuk dukungan offline dan pembaruan cache.

* `catat-cuan-dummy.json` — *(Opsional)* Data contoh untuk mencoba tampilan aplikasi.