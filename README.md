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

## Struktur
Lihat `docs/spec.md`.

## Untuk AI agent / kontributor
Baca **`AGENTS.md`** (instruksi kerja: acuan spesifikasi & desain, batasan implementasi lean, dan kewajiban sinkronisasi dokumentasi).

## Fitur
- CRUD task & subtask offline
- Pecah tugas jadi beberapa micro-step
- Edit task
- Timer 2 menit (Web Worker) + decision modal
- PWA installable & offline

## PWA / Install
- Service worker hanya aktif saat build production (`npm run build` + `npm run preview`) dan di dev lewat `npm run dev:pwa` (`PWA_DEV=true`). `npm run dev` biasa tidak mendaftarkan service worker, agar cache dev tidak menyajikan versi lama.
- Tombol "Pasang" muncul di header saat browser menawarkan prompt; alternatifnya buka Settings → "Pasang aplikasi" atau ikon instal di address bar Chrome / menu ⋮ → Install Mula.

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