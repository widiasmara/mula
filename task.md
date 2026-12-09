# Task List — Mula (Two-Minute Task Catalyst)

Checklist pengerjaan & status. Spesifikasi lengkap ada di `docs/spec.md` (dokumen gabungan).

## Fase 1: Scaffold Fondasi & Brand Identity
- [x] Inisialisasi project Vite + Alpine.js + Tailwind CSS v4 (scaffold di root repo).
- [x] Konfigurasi manifest PWA, service worker, palet warna Mula (Light/Dark).
- [x] Setup database lokal Dexie.js untuk skema Task, Subtask, FocusSession.
- [x] Ikon PWA PNG 192/512 (generate dari `assets/brand/logo-app-icon.svg`).
- [x] Integrasi token desain (`tokens/`) ke Tailwind theme (CSS vars + @theme).

## Fase 2: Manajemen Tugas & Guided Decomposition
- [x] Komponen List Tugas dengan filter tag dan target waktu.
- [x] Input manual cepat (Quick Add).
- [x] Guided Micro-Task Wizard (modal pemecah tugas 30-detik).
- [x] Pemecahan multi-subtask (AI ditunda).

## Fase 3: Timer Fokus & Decision Loop
- [x] Web Worker timer (`src/timer-worker.js`).
- [x] Audio synthesizer (`src/audio.js` playZenChime).
- [x] Decision Modal: logika pilihan "Berhenti Sekarang" vs "Lanjut Momentum" + penyimpanan session.
- [x] Pencatatan analitik sederhana (jumlah sesi awal yang memicu lanjut).

## Fase 4: PWA Features
- [x] Web Notification API (izin + notif saat timer selesai).
- [x] Push banner instalasi PWA (tangkap `beforeinstallprompt` + tombol Pasang).

## Fase 5: Audit & Polish UI (Impeccable)
- [x] Aksesibilitas: label pada semua input, dialog semantics (`role`, `aria-modal`), fokus masuk/kembali, focus trap, Escape, scroll lock + `inert`.
- [x] Target sentuh ≥ 44px (tombol, ikon, chip, checkbox, link aksi).
- [x] Kontras token diperbaiki (muted light `#5F7085`, dark `#94A3B8`, secondary dark `#CBD5E1`); tag theme-aware.
- [x] Copy & state: decision setara visual, copy momentum sesuai durasi, empty state filter kosong, skeleton saat memuat.
- [x] Hierarki layar Zen: timer di atas, langkah berikutnya sebagai info sekunder di bawah.
- [x] Amber dikurangi dari CTA kartu (sage) agar "spark" tetap bermakna; hover kartu hanya di perangkat hover.
- [x] Font self-host (`public/fonts/`) + overlay blur diringankan; transisi `all` dihapus.
- [x] Konfirmasi hapus inline + "Urungkan" 6 detik; ekspor/impor cadangan JSON (`src/backup.js`).
- [x] `meta[theme-color]` mengikuti tema; alt logo dekoratif.

## Fase 6: Penyesuaian Produk
- [x] Hapus fitur import kalender dari Settings (UI, logika, parser, test).
- [x] Durasi timer bisa diatur (sesi awal & momentum; default 2 & 15 menit) + label tombol dinamis.
- [x] Jam saat ini di baris meta atas filter (mono 12px, muted, `tabular-nums`).
- [x] Tema default gelap saat belum ada preferensi (termasuk splash/manifest PWA); pilihan terang tetap disimpan.

## Fase 7: Urgensi Due, Momentum Arc & Tunas
- [x] `src/due.js`: level due (`none`/`calm`/`soon`/`today`/`overdue`), label relatif, prioritas pin hari ini/lewat.
- [x] Ornamen kartu due (garis rambut amber, pill, ikon busur, denyut hanya kartu terdekat) + token `spark-ink`.
- [x] `src/growth.js`: lima tahap tunas (Biji → Mekar) dan jarak ke tahap berikutnya.
- [x] Momentum Arc SVG di Zen + titik cahaya + reset transisi + reduced motion.
- [x] Tunas SVG inline di decision modal, empty state, footer Zen, dan Settings (nama opsional).
- [x] Dexie v2 (`meta`) + `creditGrowth` monoton; poin dari sesi fokus selesai & langkah mikro.
- [x] Cadangan v2 (`profile`) + impor v1/v2 dengan merge `max` agar pertumbuhan tidak mundur.
- [x] Unit test due, growth, progres timer, profil DB, dan backup v1/v2.

## Fase 8: Deploy GitHub Pages
- [x] `vite.config.js`: base dari `MULA_BASE` (default `/`), manifest menurunkan `start_url`/`scope` dan ikon relatif.
- [x] Workflow `.github/workflows/deploy.yml`: test + build `/mula/` + upload artifact + deploy Pages.
- [x] Dokumentasi deploy di `README.md`, `docs/spec.md` §8, dan `AGENTS.md` §2.
- [x] Verifikasi production: halaman 200, manifest `/mula/`, SW scope `/mula/`, font/logo termuat, offline reload bekerja (run Actions sukses).

## Fase 9: Perbaikan Safari iOS
- [x] Handler `done` menampilkan decision modal lebih dulu; akses `Notification` di-guard `typeof`.
- [x] AudioContext di-unlock saat tombol mulai/lanjut (gesture) agar chime tetap berbunyi di iOS.
- [x] Petunjuk pasang sesuai platform: iOS/Safari → Bagikan → Tambah ke Layar Utama; deteksi standalone.

## Fase 10: Quick Add Bertingkat, Baris Meta & Hero Tunas
- [x] Quick Add bertingkat: T0 (judul + tambah), T1 (Opsi → tag/tanggal), T2 (modal edit); bar tetap di bawah pada ponsel, kartu di atas pada layar ≥640px.
- [x] Bar tetap menghormati safe-area, `padding-bottom` daftar, dan bilah "Urungkan" yang naik di atas composer.
- [x] Baris meta tanggal + jam (`Rabu, 9 Des · 08.42`) di atas chip filter; jam keluar dari samping judul.
- [x] Hapus tunas dari dashboard; hero **Tunasmu** di paling atas Settings dengan ring progres ke tahap berikutnya (±112px ponsel / ±144px lebar).
- [x] Poin sesi diberikan saat timer selesai; decision modal menampilkan badge `+1`, baris pertumbuhan, dan animasi pop (reduced motion aman).
- [x] `stageProgress` di `src/growth.js` + unit test.

## Fase 11: Kartu Tugas Ringkas & Undangan Pecah
- [x] Langkah ≥2 collapsed: satu baris langkah berikutnya + `done/total` + toggle; expand menampilkan header + seluruh daftar.
- [x] Baris collapsed tetap bisa dicentang; setelah selesai, baris berganti ke langkah berikutnya.
- [x] Toggle 44px dengan `aria-expanded`/`aria-controls`; state expand per sesi (`expandedSteps`).
- [x] Ghost step `＋ Satu langkah kecil, kalau mau` hanya di kartu pertama tanpa langkah yang bukan overdue; membuka modal edit dengan satu langkah kosong terfokus.
- [x] `summarizeSteps` di `src/task-utils.js` + unit test; total 36 test.

## Verifikasi

### Automated Tests
- [x] Unit test logika timer + progres busur (`tests/timer.test.js`).
- [x] Unit test penyimpanan & query Dexie + profil tunas (`tests/db.test.js`).
- [x] Unit test cadangan JSON v1/v2 (`tests/backup.test.js`).
- [x] Unit test status due & prioritas pin (`tests/due.test.js`).
- [x] Unit test tahap pertumbuhan tunas (`tests/growth.test.js`).

### Manual Verification
- [ ] Verifikasi PWA: prompt "Install App" muncul; app bisa dibuka offline. (perlu manual di browser)
- [ ] Uji Latar Belakang (Timer Sleep Test). (perlu manual di device)
- [ ] Uji Flow Psikologis. (perlu manual)
- [ ] Safari iOS tab biasa: timer selesai tetap memunculkan decision modal (tanpa Notification API).
- [ ] Safari iOS: chime terdengar setelah unlock audio, dan panduan pasang menampilkan Bagikan → Tambah ke Layar Utama.

## Acceptance Criteria MVP
- [x] CRUD task & subtask offline.
- [x] Pecah tugas jadi micro-step.
- [x] Timer fokus akurat saat backgrounded (Web Worker) dengan durasi yang bisa diatur.
- [x] Chime berbunyi di 0.
- [x] Decision modal 2 opsi bebas rasa bersalah.
- [x] Session tersimpan.
- [x] PWA installable & offline (manifest + SW).
- [x] Modal & form dapat dioperasikan keyboard/screen reader; teks kecil lolos kontras AA.
- [x] Due urgency tenang (tanpa merah), timer dengan Momentum Arc, dan tunas tumbuh monoton.
- [ ] Lighthouse PWA ≥ 90 (perlu audit manual).