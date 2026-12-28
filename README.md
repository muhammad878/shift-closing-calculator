# Shift Closing Calculator (`shift-closing-calculator`)

Web aplikasi utilitas untuk menghitung dan menyusun laporan closing harian secara cepat dan presisi, dilengkapi halaman awal interaktif berbasis **Three.js 3D**.

## Fitur Utama
- **Halaman Awal Interaktif 3D (`index.html`):** Model 3D kalkulator meja prosedural menggunakan Three.js (`RoundedBoxGeometry`, `RoomEnvironment` IBL, `OrbitControls`, *raycasting* tombol 3D interaktif, dan layar LCD dinamis berbasis *CanvasTexture*).
- **Kalkulator Closing Real-Time (`kalkulator.html`):**
  - Perhitungan otomatis **Capaian Sales Bulanan (%)**, **Rata-rata PV Harian**, **Capaian PV (%)**, dan **Sisa Target Sales + estimasi kebutuhan per hari**.
  - Kalkulasi rasio **Focus Product** (*SOE*, *Food*, *Medium Cup*) terhadap PV hari ini.
  - Rekap **Combo & Add On** (*Drink+Food*, *Drink+Drink*, *Add On*) serta catatan *Update / Review* dan *Raw Mat Kosong*.
- **Pratinjau & Salin Report Instan:** Format teks report closing tersusun otomatis setiap kali angka diubah dan siap disalin dengan satu klik.
- **Penyimpanan Lokal (`localStorage`):** Nama outlet, target bulanan, input terakhir, serta riwayat closing tersimpan otomatis di perangkat tanpa perlu backend atau login.

## Teknologi
- **HTML5 & CSS3** (Anti-Slop operational ledger UI, `IBM Plex Sans` + `IBM Plex Mono` tabular numerals)
- **Vanilla JavaScript (ES6+)**
- **Three.js r188** (`OrbitControls`, `RoundedBoxGeometry`, `RoomEnvironment`)

## Struktur File
- `index.html` — Halaman awal dengan aset 3D kalkulator Three.js interaktif.
- `landing.css` — Stylesheet halaman awal.
- `kalkulator.html` — Halaman utama Kalkulator Closing.
- `style.css` — Stylesheet halaman kalkulator.
- `script.js` — Logika perhitungan, format report, `localStorage`, dan riwayat closing.

## Cara Menjalankan
Buka langsung file `index.html` di browser modern, atau jalankan melalui *local static server* / GitHub Pages.
