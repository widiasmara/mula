# Mula — Two-Minute Task Catalyst (PWA)

Tech stack: Vite + Alpine.js + Tailwind CSS v4 + Dexie.js (IndexedDB) + PWA.

## Quick start

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

## Deploy ke GitHub Pages

Aplikasi production: **https://widiasmara.github.io/mula/**

- Deploy otomatis lewat GitHub Actions (`.github/workflows/deploy.yml`) setiap push ke `main`, atau manual dari tab **Actions → Deploy ke GitHub Pages → Run workflow**.
- Workflow menjalankan `npm ci`, `npm test`, lalu build dengan `MULA_BASE=/mula/` (project site GitHub Pages) dan mengunggah `dist/`.
- Untuk mereproduksi build Pages secara lokal:

  ```bash
  MULA_BASE=/mula/ npm run build
  MULA_BASE=/mula/ npm run preview
  ```

  Buka `http://localhost:4173/mula/` (build lokal biasa tetap di `/`).

- Halaman **Settings → Pages → Source** harus diset ke **GitHub Actions**. Workflow mencoba mengaktifkannya otomatis; jika token tidak diizinkan, aktifkan sekali secara manual.
- Custom domain: build dengan `MULA_BASE=/` lalu atur domain di Settings → Pages.
- Manifest PWA menurunkan `start_url`/`scope` dari base, jadi install dan offline mengikuti subpath `/mula/`.

## Struktur
Lihat `docs/spec.md`.

## Untuk AI agent / kontributor
Baca **`AGENTS.md`** (instruksi kerja: acuan spesifikasi & desain, batasan implementasi lean, dan kewajiban sinkronisasi dokumentasi).

## Fitur
- CRUD task & subtask offline
- Pecah tugas jadi beberapa micro-step
- Langkah kecil di kartu ringkas (collapsible) + undangan halus untuk memecah tugas
- Edit task
- Timer fokus (Web Worker) dengan durasi yang bisa diatur + decision modal (sesi awal / momentum) dengan umpan balik pertumbuhan tunas
- Quick add bertingkat (bar bawah di ponsel); tanggal + jam di baris meta
- Hero tunas di Settings dengan busur progres tahap
- Ekspor & impor cadangan JSON (Settings → Data & cadangan)
- PWA installable & offline

## Aksesibilitas & keyboard
- Semua input berlabel; modal memakai `role="dialog"`/`alertdialog` dengan fokus terkurung.
- `Esc` menutup modal Edit/Pengaturan; Decision modal harus dipilih secara sadar.
- Target sentuh minimal 44px; teks kecil memakai token kontras AA di light maupun dark.

## Font & offline
- Plus Jakarta Sans dan JetBrains Mono di-`self-host` di `public/fonts/` (subset latin) dan diprecache service worker. Tidak ada permintaan ke Google Fonts, jadi tipografi tetap sama saat offline.

## PWA / Install
- Service worker hanya aktif saat build production (`npm run build` + `npm run preview`) dan di dev lewat `npm run dev:pwa` (`PWA_DEV=true`). `npm run dev` biasa tidak mendaftarkan service worker, agar cache dev tidak menyajikan versi lama.
- Ikon "Pasang aplikasi" muncul di header pada layar ≥640px saat browser menawarkan prompt. Di ponsel, buka Settings → "Pasang aplikasi": Android/Chrome memakai prompt instal, sedangkan di iPhone/iPad tombol berubah menjadi "Cara pasang" dengan panduan **Safari → Bagikan → Tambah ke Layar Utama** (browser iOS lain harus membuka Safari).

## Cache & update
- Update otomatis: service worker baru mengambil alih, lalu halaman reload sekali (lihat `controllerchange` di `src/main.js`).
- Jika masih melihat versi lama (mis. service worker lama dari sesi sebelumnya), buka Settings → **Muat ulang**, atau DevTools → Application → Storage → **Clear site data**. Alternatif lewat console:

```js
navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister()));
caches.keys().then(ks => ks.forEach(k => caches.delete(k)));
location.reload();
```

Versi build dan waktu build ditampilkan di Settings untuk memudahkan verifikasi.

## Catatan
- Ikon PWA PNG tersedia di `public/icons/` (any + maskable), digenerate dari `assets/brand/logo-app-icon.svg` dan `logo-app-icon-maskable.svg`.
- Database lokal: Dexie.js (rekomendasi). Lihat spec §2.
- Durasi timer tersimpan di `localStorage` (`mula-focus-minutes`, `mula-momentum-minutes`); default 2 dan 15 menit.