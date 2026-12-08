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
- [x] Jam saat ini di header dashboard (mono 12px, muted, `tabular-nums`).

## Verifikasi

### Automated Tests
- [x] Unit test logika timer (`tests/timer.test.js`).
- [x] Unit test penyimpanan & query Dexie (`tests/db.test.js`).
- [x] Unit test cadangan JSON (`tests/backup.test.js`).

### Manual Verification
- [ ] Verifikasi PWA: prompt "Install App" muncul; app bisa dibuka offline. (perlu manual di browser)
- [ ] Uji Latar Belakang (Timer Sleep Test). (perlu manual di device)
- [ ] Uji Flow Psikologis. (perlu manual)

## Acceptance Criteria MVP
- [x] CRUD task & subtask offline.
- [x] Pecah tugas jadi micro-step.
- [x] Timer fokus akurat saat backgrounded (Web Worker) dengan durasi yang bisa diatur.
- [x] Chime berbunyi di 0.
- [x] Decision modal 2 opsi bebas rasa bersalah.
- [x] Session tersimpan.
- [x] PWA installable & offline (manifest + SW).
- [x] Modal & form dapat dioperasikan keyboard/screen reader; teks kecil lolos kontras AA.
- [ ] Lighthouse PWA ≥ 90 (perlu audit manual).