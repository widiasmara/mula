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

## Fase 3: Timer 2-Menit & Decision Loop
- [x] Web Worker timer (`src/timer-worker.js`).
- [x] Audio synthesizer (`src/audio.js` playZenChime).
- [x] Decision Modal: logika pilihan "Berhenti Sekarang" vs "Lanjut Momentum" + penyimpanan session.
- [x] Pencatatan analitik sederhana (jumlah 2-menit yang memicu lanjut).

## Fase 4: PWA Features & Integrasi Kalender
- [x] Web Notification API (izin + notif saat timer selesai).
- [x] Push banner instalasi PWA (tangkap `beforeinstallprompt` + tombol Pasang).
- [x] Parser iCal (.ics) untuk sinkronisasi tugas dari Google/Apple Calendar (best-effort + proxy).

## Verifikasi

### Automated Tests
- [x] Unit test logika timer (`tests/timer.test.js`).
- [x] Unit test penyimpanan & query Dexie (`tests/db.test.js`).
- [x] Unit test parser iCal feed (`tests/ical.test.js`).

### Manual Verification
- [ ] Verifikasi PWA: prompt "Install App" muncul; app bisa dibuka offline. (perlu manual di browser)
- [ ] Uji Latar Belakang (Timer Sleep Test). (perlu manual di device)
- [ ] Uji Flow Psikologis. (perlu manual)

## Acceptance Criteria MVP
- [x] CRUD task & subtask offline.
- [x] Pecah tugas jadi micro-step.
- [x] Timer 2 menit akurat saat backgrounded (Web Worker).
- [x] Chime berbunyi di 0.
- [x] Decision modal 2 opsi bebas rasa bersalah.
- [x] Session tersimpan.
- [x] PWA installable & offline (manifest + SW).
- [ ] Lighthouse PWA ≥ 90 (perlu audit manual).