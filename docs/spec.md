# Mula — Spesifikasi Aplikasi

**Mula** (*Two-Minute Task Catalyst*) adalah PWA local-first untuk membantu orang dengan executive dysfunction/ADHD melewati *task paralysis*: pecah tugas besar menjadi aksi mikro 30 detik, jalankan timer fokus singkat (default 2 menit), lalu beri pilihan bebas rasa bersalah — berhenti atau lanjut momentum.

- **Tagline**: *"Cukup dua menit. Mulai saja."*
- **Stack**: Vite + Alpine.js 3 + Tailwind CSS v4 + Dexie.js (IndexedDB) + `vite-plugin-pwa`.
- **Prinsip**: local-first/offline-first, tanpa backend wajib, 100% data di perangkat.
- **Dokumen terkait**: `docs/design.md` (design system & tone of voice), `tokens/*` (token), `task.md` (checklist & status pengerjaan).

---

## 1. Prinsip Produk

1. **Low cognitive load** — satu fokus aksi, tanpa dashboard penuh widget.
2. **Guilt-free** — berhenti setelah sesi awal adalah keberhasilan; tidak ada streak punitive atau pesan menghakimi.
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
  - Amber (spark): `#F59E0B`, apricot `#FB923C`, soft `#FFFBEB`, `spark-ink` `#B45309` (light) / `#FBBF24` (dark) untuk teks/pill yang lolos kontras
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

**Rekomendasi database offline**: Dexie.js (API bersih, transaksi & index, ±25KB, cocok untuk skema task/subtask/session). Alternatif: `idb` (wrapper lebih tipis), `wa-sqlite`+OPFS (jika butuh SQL kompleks). Hindari `localStorage` (limit 5MB, sinkron) dan PouchDB (berat, butuh sync server).

**Script**: `npm run dev` (tanpa service worker), `npm run dev:pwa` (SW aktif untuk uji install), `npm run build`, `npm run preview`, `npm test` (Vitest).

---

## 4. Struktur Proyek

```
index.html                 # markup + seluruh binding Alpine
src/main.js                # appShell() + registrasi SW + wiring state

src/db.js                  # skema Dexie & helper CRUD
src/audio.js               # playZenChime()
src/backup.js              # serialisasi & validasi cadangan JSON
src/timer-core.js          # logika tick timer (unit-testable)
src/timer-worker.js        # countdown Web Worker
src/task-utils.js          # pickNextSubtask()
src/due.js                 # getDueState() & prioritas due
src/growth.js              # stageFor() tahap tunas
src/style.css              # Tailwind + token + font lokal + komponen UI
tokens/                    # design tokens
.github/workflows/         # deploy GitHub Pages (build + test + artifact)
public/fonts/              # woff2 latin (Plus Jakarta Sans, JetBrains Mono)
public/icons/              # PNG PWA (any + maskable) & apple-touch-icon
tests/                     # Vitest (db, timer, task-utils, backup)
```

State flow: `appShell().init()` memuat task dari Dexie → render via Alpine. Semua mutasi lewat helper di `src/db.js` lalu `refreshTasks()`. Timer worker mengirim `tick`/`done`; saat `done` → chime + notifikasi + decision modal.

---

## 5. Model Data

```ts
// IndexedDB (Dexie) — database "mula"
db.version(2).stores({
  tasks: 'id, status, targetDate, createdAt',
  meta: 'key'
});
// subtasks & sessions disimpan nested di dalam task.
// meta menyimpan profil tunas: { key: 'profile', points, name, updatedAt }

interface Task {
  id: string;                 // crypto.randomUUID()
  title: string;
  notes?: string;
  tags: string[];             // mis. ['#skripsi']
  targetDate?: string | null; // ISO
  source: 'manual' | 'integration';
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

// Tabel meta — satu record profil tunas
interface Profile {
  key: 'profile';
  points: number;      // monoton, hanya bertambah
  name: string;        // nama opsional, maks 20 karakter
  updatedAt: number;
}
```

---

## 6. Alur Pengguna

### 6.1 Menambah & mengelola tugas
- **Quick Add bertingkat**:
  - **T0 (default)**: hanya judul + tombol tambah. Di ponsel, form tampil sebagai **bar tetap di bawah** (dekat jempol, di atas safe-area); di layar ≥640px, form menjadi kartu di atas daftar.
  - **T1**: tombol "Opsi" membuka tag dan target waktu di dalam kartu yang sama. Tidak ada baris opsi yang selalu memakan ruang.
  - **T2**: modal edit untuk judul, tag, target waktu, dan langkah kecil (subtask).
- Setelah simpan, judul dikosongkan dan form tetap terbuka agar beberapa tugas bisa ditambahkan berturut-turut. Tombol tambah menjadi centang ±1.2 detik sebagai konfirmasi (tanpa auto-scroll, karena di ponsel tugas baru masuk ke atas daftar).
- **Kartu tugas & langkah kecil**:
  - **1 langkah**: tampil sebagai satu baris seperti biasa, tanpa toggle.
  - **≥2 langkah**: collapsed secara default — hanya **langkah pertama yang belum selesai** + hitungan `1/4` + chevron. Penanda ini tetap bisa dicentang; setelah dicentang, baris berganti ke langkah berikutnya. Tombol hitungan/chevron membuka seluruh daftar (`N dari M langkah` + "Sembunyikan"). State expand per sesi, tidak disimpan ke IndexedDB.
  - **Semua langkah selesai**: baris terakhir tetap tampil dengan coretan + `M/M`; daftar lengkap bisa dibuka untuk meninjau.
  - **0 langkah**: satu undangan halus `＋ Satu langkah kecil, kalau mau` di **satu kartu saja** (kartu pertama tanpa langkah yang **bukan** `overdue`). Tap membuka modal edit dengan satu langkah kosong sudah ditambahkan dan langsung difokuskan.
- **Edit**: satu modal untuk judul, tag, target waktu, sekaligus daftar langkah (subtask).
- **Hapus**: tombol ikon → konfirmasi inline di kartu ("Hapus tugas ini?"). Setelah dihapus muncul bilah "Urungkan" selama 6 detik (di ponsel bilah ini naik di atas composer).
- **Filter**: chip "Semua" + tag. Bila filter tidak menemukan apa pun, tampil pesan khusus + tombol "Lihat semua tugas" (bukan empty state "belum ada tugas").
- **Status subtask**: checkbox di kartu langsung tersimpan ke IndexedDB; seluruh baris langkah menjadi area klik.
- **Target waktu (due)**: `targetDate` ditampilkan relatif dan memakai empat tingkat visual tanpa merah:
  - `calm` (> 3 hari): tanggal absolut (`8 Des · 14.00`), muted.
  - `soon` (1–3 hari): label `Besok`/`N hari lagi` + titik amber, garis rambut hangat 35% di tepi atas kartu.
  - `today` (hari kalender yang sama): pill amber-soft `Hari ini · 14.00`, sapuan latar tipis, denyut halus hanya pada kartu terdekat.
  - `overdue`: pill netral + teks `spark-ink` `Lewat N hari` + ikon busur terbuka; tanpa animasi dan tanpa kata menghakimi.
  - Tugas `today`/`overdue` dipin ke atas daftar; sisanya mempertahankan urutan `createdAt`. Perhitungan berbasis hari kalender lokal, bukan selisih 24 jam.

### 6.2 Pemecahan tugas (guided decomposition)
- Tombol "Pecah" membuka modal: *"Apa satu aksi fisik paling mudah yang bisa kamu lakukan dalam 30 detik pertama?"*
- Mendukung **beberapa langkah sekaligus** (bukan hanya satu); langkah pertama ditandai `isFirstStep`.
- Langkah bisa ditambah/dihapus, termasuk saat edit.
- Shortcut `＋ Satu langkah kecil, kalau mau` di kartu membuka modal edit dengan satu langkah kosong (langkah pertama ditandai `isFirstStep`).

### 6.3 Timer fokus (Zen Focus)
1. Tombol "Mulai {N} Menit" (N = durasi sesi awal, default 2) memilih **subtask pertama yang belum selesai** (`pickNextSubtask`); jika semua selesai, tampilkan judul tugas.
2. Layar Zen menampilkan satu langkah aktif, countdown monospace besar (`role="timer"`, tanpa `aria-live` agar tidak dibacakan tiap detik), dan **Momentum Arc**: busur SVG yang makin terisi seiring waktu berjalan (bukan mengosongkan), dengan titik cahaya di ujungnya. Angka tetap sumber waktu utama; busur murni visual (`aria-hidden`). Busur bergerak dari celah kecil seperti logo menuju lingkaran penuh, berubah apricot pada 10 detik terakhir (bukan merah), lalu decision modal muncul.
3. Langkah lain yang belum selesai ditampilkan **di bawah timer** sebagai informasi sekunder ("Langkah berikutnya", gaya muted, scrollable) agar fokus tetap pada satu aksi.
4. Timer berjalan di Web Worker; saat 0 → **decision modal selalu tampil lebih dulu**, lalu `playZenChime()` dan notifikasi (jika didukung/diizinkan) sebagai efek samping opsional. Kegagalan audio/Notification tidak boleh menghalangi dialog (Safari iOS tab biasa tidak punya `Notification`).

### 6.4 Decision loop
- **Berhenti sekarang** (netral): simpan sesi (`stopped_at_2min` untuk sesi awal, `extended_focus` untuk momentum), tandai subtask selesai, kembali ke dashboard.
- **Lanjut momentum** (amber): timer sesuai durasi momentum (default 15 menit), tandai subtask selesai.
- Kedua opsi setara secara visual (lebar, tinggi, dan bobot sama) dan tanpa penalti. `role="alertdialog"`, tidak bisa ditutup dengan Escape/klik luar.
- Copy menyesuaikan mode dan durasi: sesi awal memakai "{N} menit pertama…", momentum memakai "{M} menit fokus…" dengan tombol "Tambah {M} menit lagi" / "Cukup di sini".
- **Poin tunas**: +1 diberikan saat timer sesi benar-benar selesai (sebelum pengguna memilih), dan +1 saat subtask berubah `false → true`. Decision modal menampilkan badge `+1` dan baris pertumbuhan (`… bertambah satu titik.` / `… naik ke tahap …`) agar pertumbuhannya terlihat. Poin tidak pernah berkurang.

### 6.5 Pengaturan timer & notifikasi
- Settings → **Timer**: "Sesi awal (menit)" (1–60, default 2) dan "Momentum (menit)" (1–120, default 15), disimpan di `localStorage` (`mula-focus-minutes`, `mula-momentum-minutes`).
- Field bersifat draft: "Simpan" menyimpan dan meng-clamp nilai; "Batal" membuang perubahan.
- Settings → **Notifikasi**: tombol izin dengan umpan balik inline (`role="status"`). Di Safari iOS tab biasa API ini tidak tersedia; timer tetap menampilkan decision modal dan chime (audio di-unlock saat tombol mulai ditekan).
- Settings → **Pasang aplikasi**: memakai prompt `beforeinstallprompt` bila tersedia. Di iOS, tombol berubah menjadi "Cara pasang" dan menampilkan panduan **Safari → Bagikan → Tambah ke Layar Utama**; browser pihak ketiga di iOS diarahkan membuka Safari. Bila sudah standalone, tombol disembunyikan dan status "sudah terpasang" ditampilkan.
- Nilai timer berlaku pada sesi berikutnya; sesi yang sedang berjalan memakai durasi saat dimulai.

### 6.6 Cadangan data
- **Ekspor**: unduh `mula-backup-YYYY-MM-DD.json` berisi `{ app, version: 2, exportedAt, profile, tasks }`.
- **Impor**: pilih berkas JSON → validasi (`src/backup.js`) → konfirmasi inline menampilkan jumlah tugas → `replaceTasks` (ID sama ditimpa).
- Cadangan v1 (`{ tasks }`) tetap diterima; profil tunas default ke 0.
- Impor tidak memundurkan pertumbuhan: `points = max(points lokal, points cadangan)`; nama tunas lokal dipertahankan bila sudah diisi.
- Berkas tidak valid ditolak dengan pesan yang bisa dibaca di Settings.

### 6.7 Tunas Mula (maskot pertumbuhan)
- Tunas adalah simbol yang sudah ada di logo, bukan karakter baru. Panggungnya: decision modal (dengan badge `+1` + baris pertumbuhan), empty state, footer layar Zen, dan hero **Tunasmu** di Settings. **Tidak tampil di dashboard** — bukan kartu/widget.
- Lima tahap dari poin kumulatif: **Biji** (0–4), **Tunas** (5–14), **Daun** (15–39), **Kuncup** (40–79), **Mekar** (80+).
- Pertumbuhan **monoton**: tidak ada layu, lapar, atau streak harian. Menghapus tugas tidak mengurangi poin.
- Settings menampilkan tunas sebagai elemen pertama (hero ±112px di ponsel, ±144px di layar lebar) dengan busur yang mengisi sesuai progres ke tahap berikutnya, judul nama/tahap, jarak ke tahap berikutnya (`… titik lagi menuju …`), dan input nama opsional (maks 20 karakter).

---

## 7. UI & Aksesibilitas

- Satu komponen Alpine `appShell` berisi state, getter (`filteredTasks`, `zenOtherSubtasks`, `continuedCount`, `formattedTime`, `decisionTitle`, dll.), dan aksi.
- **Modal**: overlay redup + blur ringan, `role="dialog"`/`alertdialog` + `aria-modal` + `aria-labelledby`, fokus dipindah ke modal saat dibuka dan dikembalikan saat ditutup, Tab terkurung di dalam modal, Escape menutup (kecuali decision), scroll latar terkunci (`body.mula-modal-open`) dan layar di belakang diberi `inert`.
- **Form**: setiap input punya `<label for>` (atau `aria-label`); placeholder bukan pengganti label. Baris checkbox dibungkus `<label>` sehingga teks langkah menjadi nama aksesibel sekaligus area klik.
- **Toggle langkah**: tombol hitungan/chevron memakai `aria-expanded` + `aria-controls`, target sentuh 44px; teks langkah collapsed dipotong satu baris dan tetap bisa dicentang.
- **Target sentuh**: minimal 44px untuk tombol, ikon, chip filter, input, dan baris checkbox.
- **Status dinamis**: region `aria-live="polite"` mengumumkan tugas ditambah/dihapus/dipulihkan, sesi selesai, pertumbuhan tunas, dan hasil pengaturan.
- **Due**: label relatif memakai `<time :datetime>` dan `aria-label` kalimat lengkap; status tidak disampaikan lewat warna saja. Denyut kartu dimatikan pada `prefers-reduced-motion`.
- **Momentum Arc**: SVG `aria-hidden`; hanya digit `role="timer"` yang dibaca. Tanpa animasi saat `prefers-reduced-motion`.
- Tunas: SVG dekoratif `aria-hidden`; nama/tahap tersedia sebagai teks di Settings. Tidak ada tunas di dashboard.
- **iOS**: decision modal tidak boleh bergantung pada `Notification`/Audio; tombol pasang harus memberi panduan Safari yang benar.
- Header: logo + judul, tagline, ikon tema (terang/gelap), ikon pengaturan, ikon "Pasang aplikasi" saat prompt tersedia (layar ≥640px; di ponsel aksi pasang ada di Settings).
- **Baris meta** di atas chip filter: `Rabu, 9 Des · 08.42` (tanggal lokal + `<time>` mono 12px muted `tabular-nums`) dan hitungan momentum di kanan. Jam tidak lagi di samping judul agar tidak bersaing dengan jam status bar.
- **Empty state** dibedakan: belum ada tugas vs filter kosong; saat memuat, tampil skeleton (bukan empty state).
- **Tema default gelap** saat `mula-theme` belum ada; pilihan pengguna (`light`/`dark`) disimpan di `localStorage` dan dihormati. Tema diterapkan sebelum paint (inline script di `<head>`) dan `meta[theme-color]` ikut berubah, sehingga tidak ada kilatan terang.
- Kontras teks kecil memenuhi WCAG AA (≥ 4.5:1) di light dan dark.

---

## 8. PWA, Offline & Update

- **Deploy**: GitHub Pages project site `https://widiasmara.github.io/mula/` lewat `.github/workflows/deploy.yml` (push ke `main` atau manual). CI menjalankan test lalu build dengan `MULA_BASE=/mula/`; base lokal default `/`. Manifest menurunkan `start_url`/`scope` dari base dan ikon memakai path relatif, jadi install/offline tetap benar di subpath.
- **Manifest**: `lang "id"`, `display standalone`, theme `#0F172A`, background `#0F172A` (splash gelap mengikuti default); `start_url`/`scope` mengikuti base build.
- **Ikon**: `icon-192/512.png` (purpose `any`), `maskable-192/512.png`, `apple-touch-icon.png` 180px.
- **Service worker**: precache app shell (`cleanupOutdatedCaches`, `skipWaiting`, `clientsClaim`), registrasi manual via `virtual:pwa-register`.
- **Update**: halaman reload otomatis sekali saat SW baru mengambil alih (`controllerchange`, hanya jika sebelumnya sudah dikontrol SW). Settings menampilkan versi + waktu build dan tombol **Muat ulang** (unregister SW + hapus cache).
- **Dev**: SW nonaktif di `npm run dev`; gunakan `npm run dev:pwa` untuk menguji install prompt.
- **Install**: `beforeinstallprompt` disimpan; ikon pasang di header (layar ≥640px) dan kartu "Pasang aplikasi" di Settings. Jika tidak tersedia, tampilkan petunjuk manual (ikon address bar / menu ⋮ / Bagikan → Tambah ke Layar Utama).
- **Offline**: seluruh fitur inti (CRUD task, timer, audio, sesi) berjalan tanpa jaringan. Font di-`self-host` dari `public/fonts/` (precache SW), sehingga tipografi tidak berubah saat offline dan tidak ada permintaan ke Google Fonts.

---

## 9. Testing & Verifikasi

**Otomatis (Vitest, `tests/`)** — saat ini 36 test:
- `timer.test.js` — logika tick, kondisi selesai, dan progres busur.
- `db.test.js` — CRUD, subtask, toggle status, session, profil tunas.
- `task-utils.test.js` — pemilihan subtask berikutnya + ringkasan langkah kartu.
- `due.test.js` — level due, batas hari kalender/bulan, prioritas pin.
- `growth.test.js` — tahap tunas, jarak ke tahap berikutnya, dan progres busur Settings.
- `backup.test.js` — serialisasi v2, validasi v1/v2, profil, dan normalisasi.

**Manual**:
1. PWA: prompt install muncul, app bisa dibuka offline (Chrome/Safari).
2. Timer sleep test: jalankan sesi awal, kunci layar/minimize, pastikan chime + notifikasi tepat waktu.
3. Flow psikologis: "Pecah → Mulai → Berhenti" memberi feedback positif tanpa penalti.
4. Cek konsistensi tema (tanpa flash) dan install dari Settings.

---

## 10. Status & Roadmap

Status detail ada di `task.md`. Ringkas:
- **Selesai**: scaffold & brand, CRUD task/subtask + edit, pemecahan multi-langkah, timer dengan durasi yang bisa diatur, decision loop & sesi, chime, notifikasi, install prompt, PWA offline, unit test, audit aksesibilitas (label, dialog, fokus, kontras, target sentuh), font lokal, ekspor/impor cadangan, baris tanggal+jam di atas filter, urgensi due (empat tingkat, pin hari ini/lewat), Momentum Arc, tunas tumbuh + backup v2, quick add bertingkat (bar bawah di ponsel), umpan balik pertumbuhan di decision modal, serta kartu tugas dengan langkah collapsible + undangan pecah tugas.
- **Ditunda**: AI breakdown (Gemini).
- **Perlu manual**: audit Lighthouse PWA, timer sleep test di perangkat fisik, uji flow psikologis.

---

## 11. Acceptance Criteria MVP

- Tambah/edit/hapus task & subtask, offline.
- Pecah tugas menjadi beberapa langkah mikro.
- Timer fokus akurat saat background; durasi sesi awal & momentum dapat diatur (default 2 & 15 menit); chime berbunyi di 0.
- Decision modal dua opsi setara tanpa rasa bersalah; sesi tersimpan.
- PWA installable & dapat dipakai offline.
- Tidak ada teks/UX yang memicu rasa bersalah; visual mengikuti `docs/design.md`.
- Navigasi keyboard: modal dapat dibuka/ditutup (Escape), fokus terkurung, semua input berlabel; teks kecil lolos kontras WCAG AA.

---

## 12. Panduan Kontribusi

1. Jangan mengubah brand token atau tone of voice.
2. Semua akses database lewat `src/db.js`; semua state UI lewat `appShell`.
3. Timer wajib di Web Worker (jangan `setInterval` di main thread).
4. Tambahkan unit test untuk logika baru; jalankan `npm test` dan `npm run build` sebelum selesai.
5. Update `task.md` bila status berubah.
