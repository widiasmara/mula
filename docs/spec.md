# Mula — Spesifikasi Aplikasi

**Mula** (*Two-Minute Task Catalyst*) adalah PWA local-first untuk membantu orang dengan executive dysfunction/ADHD melewati *task paralysis*: pecah tugas besar menjadi aksi mikro 30 detik, jalankan timer 2 menit, lalu beri pilihan bebas rasa bersalah — berhenti atau lanjut momentum.

- **Tagline**: *"Cukup dua menit. Mulai saja."*
- **Stack**: Vite + Alpine.js 3 + Tailwind CSS v4 + Dexie.js (IndexedDB) + `vite-plugin-pwa`.
- **Prinsip**: local-first/offline-first, tanpa backend wajib, 100% data di perangkat.
- **Dokumen terkait**: `docs/design.md` (design system & tone of voice), `tokens/*` (token), `task.md` (checklist & status pengerjaan).

---

## 1. Prinsip Produk

1. **Low cognitive load** — satu fokus aksi, tanpa dashboard penuh widget.
2. **Guilt-free** — berhenti setelah 2 menit adalah keberhasilan; tidak ada streak punitive atau pesan menghakimi.
3. **Dopamine catalyst** — aksen amber dipakai selektif untuk memicu momentum.
4. **Micro-action clarity** — tugas selalu dipecah menjadi aksi fisik kecil (mis. "buka dokumen dan ketik judul").

Tone of voice wajib mengikuti matriks di `docs/design.md` §5. AI breakdown **ditunda** (tidak diimplementasikan).

---

## 2. Brand & Visual (ringkas)

Detail lengkap ada di `docs/design.md`; token di `tokens/tokens.css` dan `tokens/design-tokens.json`.

- **Logo**: busur jam terbuka 1/30 (2 menit) + tunas/percik momentum. Aset SVG di `assets/brand/` (`logo-mark`, `logo-horizontal`, `logo-stacked`, `logo-app-icon`, `logo-app-icon-maskable`, `favicon`).
- **Palet**:
  - Canvas: `#FBFBF9` (light) / `#0F172A` (dark)
  - Sage (calm/trust): `#3B7A57`, `#2D6A4F`, soft `#DFEDE5`
  - Amber (spark): `#F59E0B`, apricot `#FB923C`, soft `#FFFBEB`
  - Status: success `#10B981`, permissive exit `#6366F1`, destructive `#E11D48` (hanya untuk konfirmasi hapus)
- **Tipografi**: Plus Jakarta Sans (UI), JetBrains Mono (timer).
- **Bentuk**: radius kartu/modal 24px, tombol/input 12px, chip pill; shadow lembut bernuansa sage.
- **Aturan**: latar light memakai `--mula-bg-canvas` (bukan `#FFFFFF`), timer monospace, tidak ada teks yang memicu rasa bersalah.

---

## 3. Tech Stack & Database Lokal

| Lapisan | Pilihan | Catatan |
|---|---|---|
| Build | Vite 6 | ESM, HMR |
| Interaktivitas | Alpine.js 3 | Satu komponen `appShell` + getter reaktif |
| Styling | Tailwind CSS v4 | `@tailwindcss/vite`, token via CSS variables + `@theme` |
| PWA | vite-plugin-pwa (Workbox) | generateSW, precache app shell |
| Database | **Dexie.js** (IndexedDB) | Rekomendasi utama |
| Timer | Web Worker (`src/timer-worker.js`) | Akurat saat tab background/minimize |
| Audio | Web Audio API (`playZenChime()`) | Synth 528/660/792 Hz, tanpa file audio |
| Notifikasi | Web Notifications API | Opsional, fallback diam |
| Kalender | Parser iCal (`src/ical.js`) | Fetch feed publik/rahasia, best-effort + proxy opsional |

**Rekomendasi database offline**: Dexie.js (API bersih, transaksi & index, ±25KB, cocok untuk skema task/subtask/session). Alternatif: `idb` (wrapper lebih tipis), `wa-sqlite`+OPFS (jika butuh SQL kompleks). Hindari `localStorage` (limit 5MB, sinkron) dan PouchDB (berat, butuh sync server).

**Script**: `npm run dev` (tanpa service worker), `npm run dev:pwa` (SW aktif untuk uji install), `npm run build`, `npm run preview`, `npm test` (Vitest).

---

## 4. Struktur Proyek

```
index.html                 # markup + seluruh binding Alpine
src/main.js                # appShell() + registrasi SW + wiring state

src/db.js                  # skema Dexie & helper CRUD
src/audio.js               # playZenChime()
src/ical.js                # parser .ics
src/timer-core.js          # logika tick timer (unit-testable)
src/timer-worker.js        # countdown Web Worker
src/task-utils.js          # pickNextSubtask()
src/style.css              # Tailwind + token + komponen UI
tokens/                    # design tokens
public/icons/              # PNG PWA (any + maskable) & apple-touch-icon
tests/                     # Vitest (db, timer, ical, task-utils)
```

State flow: `appShell().init()` memuat task dari Dexie → render via Alpine. Semua mutasi lewat helper di `src/db.js` lalu `refreshTasks()`. Timer worker mengirim `tick`/`done`; saat `done` → chime + notifikasi + decision modal.

---

## 5. Model Data

```ts
// IndexedDB (Dexie) — database "mula", tabel "tasks"
db.version(1).stores({ tasks: 'id, status, targetDate, createdAt' });
// subtasks & sessions disimpan nested di dalam task.

interface Task {
  id: string;                 // crypto.randomUUID()
  title: string;
  notes?: string;
  tags: string[];             // mis. ['#skripsi']
  targetDate?: string | null; // ISO
  source: 'manual' | 'calendar' | 'integration';
  externalId?: string | null;
  status: 'todo' | 'in_progress' | 'completed' | 'archived';
  subtasks: Subtask[];
  sessions: FocusSession[];
  createdAt: number;
  updatedAt: number;
}

interface Subtask {
  id: string;
  title: string;
  isFirstStep: boolean;       // langkah mikro pemecah kebuntuan
  completed: boolean;
  order: number;
}

interface FocusSession {
  id: string;
  startedAt: number;
  durationSeconds: number;
  outcome: 'stopped_at_2min' | 'extended_focus' | 'abandoned';
}
```

---

## 6. Alur Pengguna

### 6.1 Menambah & mengelola tugas
- **Quick Add**: judul saja; tag dan target waktu tersembunyi di balik "Opsi lainnya".
- **Edit**: satu modal untuk judul, tag, target waktu, sekaligus daftar langkah (subtask).
- **Hapus**: tombol ikon dengan konfirmasi.
- **Filter**: chip "Semua" + tag.
- **Status subtask**: checkbox di kartu langsung tersimpan ke IndexedDB.

### 6.2 Pemecahan tugas (guided decomposition)
- Tombol "Pecah" membuka modal: *"Apa satu aksi fisik paling mudah yang bisa kamu lakukan dalam 30 detik pertama?"*
- Mendukung **beberapa langkah sekaligus** (bukan hanya satu); langkah pertama ditandai `isFirstStep`.
- Langkah bisa ditambah/dihapus, termasuk saat edit.

### 6.3 Timer 2 menit (Zen Focus)
1. "Mulai 2 Menit" memilih **subtask pertama yang belum selesai** (`pickNextSubtask`); jika semua selesai, tampilkan judul tugas.
2. Layar Zen menampilkan satu langkah aktif (monospace countdown 02:00) + tombol keluar permisif.
3. Langkah lain yang belum selesai ditampilkan sebagai informasi sekunder ("Langkah berikutnya", gaya muted, scrollable) agar fokus tetap pada satu aksi.
4. Timer berjalan di Web Worker; saat 0 → `playZenChime()`, notifikasi (jika diizinkan), dan decision modal.

### 6.4 Decision loop
- **Berhenti sekarang** (netral): simpan sesi `stopped_at_2min`, tandai subtask selesai, kembali ke dashboard.
- **Lanjut momentum** (amber): timer 15 menit, simpan sesi `extended_focus`.
- Kedua opsi setara dan tanpa penalti.

### 6.5 Kalender (opsional)
- URL iCal + proxy opsional di Settings → fetch → parse event hari ini → buat task `source: 'calendar'` (dedupe via `externalId`), best-effort terhadap CORS.

---

## 7. UI & Aksesibilitas

- Satu komponen Alpine `appShell` berisi state, getter (`filteredTasks`, `zenOtherSubtasks`, `continuedCount`, `formattedTime`, dll.), dan aksi.
- Modal: overlay blur, tombol close ikon, klik luar menutup, tombol Batal/Simpan konsisten.
- Header: logo + tagline, ikon tema (terang/gelap), ikon pengaturan, tombol "Pasang" saat install prompt tersedia.
- Form: label eksplisit, `aria-label` pada tombol ikon, focus ring, kontras memadai, dukungan `prefers-reduced-motion`.
- Tema gelap diterapkan sebelum paint (inline script di `<head>`) untuk mencegah kilatan putih saat reload.

---

## 8. PWA, Offline & Update

- **Manifest**: `id "/"`, `lang "id"`, `display standalone`, theme `#3B7A57`, background `#FBFBF9`.
- **Ikon**: `icon-192/512.png` (purpose `any`), `maskable-192/512.png`, `apple-touch-icon.png` 180px.
- **Service worker**: precache app shell (`cleanupOutdatedCaches`, `skipWaiting`, `clientsClaim`), registrasi manual via `virtual:pwa-register`.
- **Update**: halaman reload otomatis sekali saat SW baru mengambil alih (`controllerchange`, hanya jika sebelumnya sudah dikontrol SW). Settings menampilkan versi + waktu build dan tombol **Muat ulang** (unregister SW + hapus cache).
- **Dev**: SW nonaktif di `npm run dev`; gunakan `npm run dev:pwa` untuk menguji install prompt.
- **Install**: `beforeinstallprompt` disimpan; tombol "Pasang" di header dan Settings. Jika tidak tersedia, tampilkan petunjuk manual (ikon address bar / menu ⋮).
- **Offline**: seluruh fitur inti (CRUD task, timer, audio, sesi) berjalan tanpa jaringan.

---

## 9. Testing & Verifikasi

**Otomatis (Vitest, `tests/`)** — saat ini 8 test:
- `timer.test.js` — logika tick & kondisi selesai.
- `db.test.js` — CRUD, subtask, toggle status, session.
- `ical.test.js` — parsing event `.ics`.
- `task-utils.test.js` — pemilihan subtask berikutnya.

**Manual**:
1. PWA: prompt install muncul, app bisa dibuka offline (Chrome/Safari).
2. Timer sleep test: jalankan 2 menit, kunci layar/minimize, pastikan chime + notifikasi tepat waktu.
3. Flow psikologis: "Pecah → Mulai → Berhenti" memberi feedback positif tanpa penalti.
4. Cek konsistensi tema (tanpa flash) dan install dari Settings.

---

## 10. Status & Roadmap

Status detail ada di `task.md`. Ringkas:
- **Selesai**: scaffold & brand, CRUD task/subtask + edit, pemecahan multi-langkah, timer 2 menit, decision loop & sesi, chime, notifikasi, install prompt, iCal, PWA offline, unit test.
- **Ditunda**: AI breakdown (Gemini).
- **Perlu manual**: audit Lighthouse PWA, timer sleep test di perangkat fisik, uji flow psikologis.

---

## 11. Acceptance Criteria MVP

- Tambah/edit/hapus task & subtask, offline.
- Pecah tugas menjadi beberapa langkah mikro.
- Timer 2 menit akurat saat background; chime berbunyi di 0.
- Decision modal dua opsi setara tanpa rasa bersalah; sesi tersimpan.
- PWA installable & dapat dipakai offline.
- Tidak ada teks/UX yang memicu rasa bersalah; visual mengikuti `docs/design.md`.

---

## 12. Panduan Kontribusi

1. Jangan mengubah brand token atau tone of voice.
2. Semua akses database lewat `src/db.js`; semua state UI lewat `appShell`.
3. Timer wajib di Web Worker (jangan `setInterval` di main thread).
4. Tambahkan unit test untuk logika baru; jalankan `npm test` dan `npm run build` sebelum selesai.
5. Update `task.md` bila status berubah.
