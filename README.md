# Catat Cuan

**Pencatat keuangan pribadi berbasis web (PWA) — cepat, offline-first, dan 100% lokal di perangkatmu.**

## Kenapa Catat Cuan?

* **Tanpa server, tanpa akun:** Seluruh data transaksi, dompet, dan pengaturan disimpan langsung di perangkat.
* **Siap dipakai offline:** Berjalan sebagai Progressive Web App (PWA) lewat Service Worker.
* **Ringan & responsif:** Dirancang khusus untuk layar ponsel (`360px–430px` termasuk `safe-area` iOS) hingga desktop (`1280px+`).
* **Privasi berlapis:** Dilengkapi PIN 6 digit (hash `SHA-256`), biometrik perangkat, Kunci Otomatis, dan mode sembunyikan saldo.

## Fitur Utama

| Area | Fitur |
| :--- | :--- |
| **Beranda** | Total saldo, ringkasan arus kas, badge tren periode berjalan, dan transaksi terbaru. |
| **Dompet** | Kelola banyak sumber dana (tunai, bank, e-wallet) dan transfer antar dompet. |
| **Riwayat** | Daftar transaksi lengkap dengan ringkasan masuk/keluar, pencarian, dan filter. |
| **Statistik** | Kartu grafik flat minimalis dengan *segmented toggle* (`6 Bln` / `1 Thn`), sumbu Y ringkas, *tooltip* saldo bersih (`+`/`-`) per bulan aktif, dan rekap per kategori. |
| **Siklus & Kategori** | Atur tanggal awal buku kas (tgl `1–28`) sesuai jadwal gajian, plus modal tambah/hapus kategori yang lapang dan rapi. |
| **Backup Data** | Export dan Import seluruh data dalam format `.json` dengan tata letak tombol 50:50 responsif, serta opsi reset aplikasi. |

## Keamanan & Tampilan

### Privasi & Kunci Aplikasi

* **PIN 6 Digit:** Layar kunci *circular keypad* dengan auto-submit. PIN tidak disimpan sebagai teks mentah, melainkan hash `SHA-256`.
* **Biometrik (WebAuthn):** Buka aplikasi dengan sidik jari, Face ID, atau Windows Hello (dengan PIN sebagai *fallback*).
* **Kunci Otomatis:** Opsi mengunci ulang saat tab di-*minimize* atau di-refresh. Jika dimatikan, dashboard tetap terbuka meski halaman dimuat ulang.
* **Sembunyikan Saldo:** Satu klik tombol mata atau toggle di Pengaturan untuk menyamarkan seluruh nominal secara sinkron di semua tab (termasuk *tooltip* grafik Statistik).

### Desain & Interaksi

* **Light & Dark Mode** dengan **4 Warna Aksen** (`Indigo`, `Rose`, `Sunset`, `Midnight`) dalam baris kartu *inline* ringkas yang ikut menyelaraskan warna *status bar* (`theme-color`) dan warna grafik.
* **Micro-interactions 60fps:** Transisi antar tab, *press scale*, animasi *count-up* nominal, dan *haptic feedback* (`navigator.vibrate`) dengan dukungan `prefers-reduced-motion`.
* **Ikon Konsisten:** Menggunakan Lucide Icons (outline).

## Tech Stack

* **Core:** HTML5, CSS3 (Custom Properties), Vanilla JavaScript (ES6+)
* **Penyimpanan:** IndexedDB & LocalStorage
* **Keamanan:** Web Crypto API (`SHA-256`) & WebAuthn API
* **PWA:** Web App Manifest & Service Worker
* **Ikon:** Lucide Icons

## Struktur Proyek

```text
├── index.html      # Struktur halaman, navigasi, modal, dan overlay PIN
├── styles.css      # Desain flat minimalis, 4 tema warna, dan animasi
├── app.js          # State management, CRUD, chart dinamis, hideBalance, PIN, dan WebAuthn
├── manifest.json   # Konfigurasi instalasi PWA
└── sw.js           # Service Worker untuk caching offline
```

## Cara Menjalankan Lokal

Service Worker dan WebAuthn membutuhkan `localhost` atau `HTTPS`. Jangan membuka `index.html` langsung lewat `file://`.

```bash
# Menggunakan Python
python -m http.server 8080

# Atau menggunakan Node.js
npx serve .
```

Lalu buka **`http://localhost:8080`** di browser.

### Instalasi di HP / Desktop

* **Android / Desktop (Chrome, Edge):** Buka lewat HTTPS, lalu klik **Install** dari address bar atau menu browser.
* **iOS (Safari):** Ketuk **Share** → **Add to Home Screen**.

## Catatan Keamanan

* Aplikasi tidak mengirim data keuangan atau biometrik ke server mana pun.
* Verifikasi biometrik ditangani sepenuhnya oleh sistem operasi perangkat.
* Implementasi WebAuthn sisi klien ditujukan sebagai **kunci privasi lokal**, bukan autentikasi kelas perbankan.
* Lakukan **Export JSON** secara berkala sebelum menghapus cache browser atau berganti perangkat.