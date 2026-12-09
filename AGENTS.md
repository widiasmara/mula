# AGENTS.md — Instruksi untuk AI Agent

File ini adalah **satu-satunya instruksi kerja** untuk agent yang membaca/mengubah repo **Mula** (PWA *Two-Minute Task Catalyst*). Baca ini sebelum melakukan perubahan apa pun.

---

## 1. Wajib dibaca lebih dulu

| File | Isi | Kapan dibaca |
|---|---|---|
| `docs/spec.md` | Spesifikasi produk, arsitektur, data model, alur, PWA, testing | Selalu |
| `docs/design.md` | Design system, tone of voice, copywriting, blueprint komponen | Setiap menyentuh UI/teks |
| `tokens/tokens.css`, `tokens/design-tokens.json` | Token warna, radius, shadow, tipografi | Setiap menyentuh styling |
| `task.md` | Checklist status pekerjaan | Sebelum & sesudah mengerjakan |
| `README.md` | Cara menjalankan, script, troubleshooting cache | Saat mengubah setup/script |

Aturan: **spesifikasi & desain adalah sumber kebenaran.** Jika implementasi dan dokumen berbeda, perbaiki salah satunya — jangan biarkan keduanya berjalan sendiri.

---

## 2. Batasan produk (jangan diubah tanpa diminta)

- **Stack tetap ringan**: Vite + Alpine.js 3 + Tailwind CSS v4 + Dexie.js + `vite-plugin-pwa`. Jangan menambah framework, state manager, UI kit, atau router.
- **Local-first**: tidak ada backend, tidak ada akun, semua data di IndexedDB. Jangan menambah panggilan jaringan untuk fitur inti.
- **Guilt-free**: tidak ada streak punitive, alarm keras, atau teks yang menghakimi. Ikuti matriks copywriting `docs/design.md`.
- **AI breakdown ditunda**. Jangan mengimplementasikan ulang tanpa instruksi eksplisit.
- **Brand**: jangan ubah logo, palet, atau tone. Warna merah (`--mula-destructive`) hanya untuk konfirmasi hapus.
- **Keputusan UX yang sudah disepakati** (jangan dikembalikan tanpa alasan kuat):
  - Quick Add bertingkat: **bar tetap di bawah pada ponsel**, kartu di atas pada layar ≥640px. T0 = judul + tombol tambah; detail (tag/tanggal) di balik "Opsi"; langkah kecil di modal edit. Jangan kembalikan form penuh yang selalu memakan ruang di atas daftar.
  - Field opsional (tag/tanggal) tersembunyi di balik "Opsi".
  - Langkah kecil di kartu: **≥2 langkah collapsed** (satu langkah berikutnya + hitungan `done/total`, expand eksplisit); **0 langkah** dapat satu undangan halus `＋ Satu langkah kecil, kalau mau` di kartu pertama non-overdue. Jangan memakai copy "belum ada langkah" atau badge peringatan.
  - Edit + pecah langkah digabung dalam satu modal.
  - Aksi memakai ikon (edit/hapus/tema/settings), bukan teks merah.
  - Timer memilih **subtask pertama yang belum selesai**; langkah lain tampil sebagai info sekunder.
  - Durasi timer dapat diatur di Settings (default 2 menit untuk sesi awal, 15 menit untuk momentum); angka durasi tidak boleh hard-coded di copy atau logika.
  - Jam dan tanggal tampil di **baris meta di atas chip filter** (`Rabu, 9 Des · 08.42`, 12px mono muted `tabular-nums`), bukan di samping judul — hindari dua jam berdekatan dengan jam status bar.
  - Import kalender (iCal/proxy) dihapus; jangan dihidupkan kembali tanpa instruksi eksplisit.
  - Tema default **gelap** bila preferensi `mula-theme` belum ada; pilihan terang tetap disimpan dan dihormati. Tema diterapkan sebelum paint (inline script di `<head>`) untuk mencegah kilatan terang, dan manifest PWA memakai theme/background gelap.
  - Service worker nonaktif di `npm run dev` (pakai `npm run dev:pwa` untuk uji install).
  - Urgensi due memakai empat level (`calm`/`soon`/`today`/`overdue`) dengan amber + `spark-ink`; **tidak pernah merah**, tanpa copy menghakimi. Tugas `today`/`overdue` dipin ke atas; label relatif berbasis hari kalender lokal.
  - Zen timer memakai **Momentum Arc yang mengisi** (bukan mengosongkan), titik cahaya di ujung busur (bukan tunas yang diputar), dan digit tetap satu-satunya sumber waktu. Reduced motion mematikan transisi/denyut.
  - Tunas adalah maskot dari simbol logo, bukan karakter baru. Pertumbuhan **monoton** (tidak layu/streak), disimpan di Dexie v2 (`meta`), ikut di backup v2. **Tidak tampil di dashboard**; panggungnya decision modal, empty state, footer Zen, dan hero **Tunasmu** di Settings (ring progres, ±112px/±144px).
  - Poin sesi diberikan **saat timer selesai**, sebelum pengguna memilih di decision modal, dan modal menampilkan badge `+1` + baris pertumbuhan. Jangan memindahkan pemberian poin kembali ke tombol pilihan.
  - Safari iOS: decision modal **tidak boleh bergantung** pada `Notification` (akses `Notification.permission` wajib di-guard) atau audio. Chime di-unlock dari gesture tombol mulai. Petunjuk pasang di iOS harus mengarah ke Safari → Bagikan → Tambah ke Layar Utama, bukan prompt Chrome.
  - Deploy production memakai GitHub Pages project site (`/mula/`) via `.github/workflows/deploy.yml`. Base CI diset `MULA_BASE=/mula/`; build lokal default `/`. Jangan hardcode `/` pada manifest (`start_url`/`scope`/ikon) — biarkan diturunkan dari base agar subpath aman.

---

## 3. Prinsip implementasi (lean)

1. **Satu komponen Alpine** (`appShell` di `src/main.js`) berisi state + aksi; logika murni dipisah ke modul kecil (`timer-core.js`, `task-utils.js`, `due.js`, `growth.js`, `backup.js`) agar bisa diuji. Jangan membuat `components/` atau abstraksi baru tanpa kebutuhan nyata.
2. **Semua akses database lewat `src/db.js`.** Jangan memanggil Dexie langsung dari `main.js` atau markup.
3. **Timer wajib di Web Worker** (`src/timer-worker.js`). Jangan `setInterval` di main thread.
4. **Audio lewat `playZenChime()`** (Web Audio API). Jangan menambah file audio.
5. **Markup tetap di `index.html`** dengan binding Alpine; hindari template string/render manual.
6. **Tailwind v4 (kanonik)**: pakai utility dari token tema, mis. `text-mula-text-muted`, `bg-mula-surface`, `border-mula-border`, `shadow-mula-soft` — jangan `[var(--...)]`/`(--...)` bila token tema sudah ada. Important modifier di akhir (`py-2!`, `hover:bg-mula-spark-apricot!`), dan gunakan `wrap-break-word` (bukan `break-words`). Jangan hardcode warna brand baru; tambahkan token `--color-*`/`--shadow-*` di `@theme` (`src/style.css`) bila perlu.
7. **Dependensi**: setiap dependensi baru harus dijustifikasi dan dipakai nyata. Prioritaskan yang sudah ada.
8. **Ukuran**: target bundle tetap kecil (± <200KB gzip). Cek `npm run build` sebelum selesai.
9. **Aksesibilitas**: pertahankan focus ring, `aria-label` pada tombol ikon, label form, `prefers-reduced-motion`.

---

## 4. Alur kerja yang diharapkan

1. Baca `docs/spec.md`, `docs/design.md`, dan `task.md` (bagian yang relevan).
2. Rencanakan perubahan terkecil yang menyelesaikan tugas.
3. Implementasi sesuai batasan di atas.
4. Jalankan `npm test` dan `npm run build`. Jangan selesaikan pekerjaan dengan build/test gagal.
5. Uji manual bila menyentuh UI/PWA (tema, install, timer, checkbox, modal).
6. **Sinkronkan dokumentasi** (lihat §5).
7. Perbarui status di `task.md`.

Script: `npm run dev`, `npm run dev:pwa`, `npm run build`, `npm run preview`, `npm test`.

---

## 5. Menjaga dokumentasi tetap sinkron (wajib)

Setiap perubahan kode harus disertai pembaruan dokumen yang relevan **pada commit/pekerjaan yang sama**:

| Perubahan | Wajib diperbarui |
|---|---|
| Perilaku/fitur/alur/data model/PWA | `docs/spec.md` |
| Visual, warna, tipografi, copywriting, komponen | `docs/design.md` (+ `tokens/*` jika token berubah) |
| Token baru/ubah nilai | `tokens/tokens.css` **dan** `tokens/design-tokens.json` |
| Script, cara menjalankan, troubleshooting | `README.md` |
| Status pekerjaan | `task.md` |
| Keputusan UX/teknis baru yang mengikat | `AGENTS.md` §2 |

Aturan dokumentasi:
- **Satu sumber kebenaran**: spesifikasi ada di `docs/spec.md`; jangan membuat dokumen baru yang menduplikasi isinya. Jika informasi bertambah, edit dokumen yang ada.
- Hapus/ubah teks lama yang sudah tidak benar — jangan menumpuk catatan "dulu begini".
- Dokumentasi berbahasa Indonesia, ringkas, dan faktual (sesuai implementasi aktual, bukan rencana).
- Jangan menulis TODO di dokumen kecuali memang tercatat sebagai pekerjaan di `task.md`.

---

## 6. Checklist sebelum menyelesaikan tugas

- [ ] `npm test` lulus.
- [ ] `npm run build` sukses.
- [ ] Tidak ada dependensi/abstraksi yang tidak perlu.
- [ ] Perubahan UI mengikuti token & tone of voice.
- [ ] `docs/spec.md` (dan `docs/design.md`/`README.md` bila relevan) sudah diperbarui.
- [ ] `task.md` mencerminkan status terbaru.
- [ ] Tidak mengembalikan fitur/keputusan yang sengaja ditunda atau dihapus.
