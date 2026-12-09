# Mula Design System & Agent Directive (`design.md`)

Dokumen ini adalah spesifikasi desain resmi dan panduan implementasi untuk **AI Coding Agents** dan pengembang frontend yang membangun antarmuka aplikasi **Mula** (*Two-Minute Task Catalyst*). 

Semua agen diwajibkan mengikuti aturan visual, filosofi neurosains, copywriting, dan struktur token yang tertuang di sini agar konsistensi aplikasi terjaga 100%.

---

## 1. Filosofi & Fondasi Neurosains

Aplikasi **Mula** dibangun berdasarkan prinsip penanganan *executive dysfunction* dan ADHD (*The Two-Minute Start*, Dr. Brandon Stewart). Hambatan terbesar bukan pada menyelesaikan pekerjaan, melainkan **daya inersia untuk memulai**.

### 4 Pilar Desain Utama:
1. **Low Cognitive Load (Beban Kognitif Rendah)**:
   - Hindari *dashboard overload* dengan belasan widget atau grafik rumit.
   - Saat pengguna membuka aplikasi dalam keadaan *overwhelmed*, tampilkan satu fokus aksi.
2. **Guilt-Free & Permissive Architecture (Bebas Rasa Bersalah)**:
   - Pengguna berhak 100% untuk berhenti setelah sesi awal tanpa penalti, tanpa peringatan merah, dan tanpa pesan yang menghakimi.
   - Tidak ada konsep *punitive streak loss* (tidak ada label "Kamu gagal mempertahankan streak").
3. **Dopamine Catalyst (Percik Momentum)**:
   - Aksen visual hangat (Warm Amber / Apricot) digunakan secara selektif sebagai pemicu dopamin (*spark*) saat memulai dan menyelesaikan sesi awal.
4. **Micro-Action Clarity**:
   - Tugas tidak boleh disajikan sebagai monster besar. Selalu fasilitasi pemecahan menjadi aksi fisik 30 detik pertama (misal: *"Buka Google Docs dan ketik judul"* alih-alih *"Tulis skripsi"*).

---

## 2. Identitas Brand & Logo

### A. Konsep Simbol
Simbol **Mula** memadukan:
- **Busur Waktu Terbuka**: Lingkaran jam dengan bukaan sebesar 1/30 (2 menit dari 60 menit).
- **Tunas Percik (Momentum Spark/Sprout)**: Dari celah 2 menit tersebut, tumbuh sebuah tunas api kecil berwarna hangat yang menandakan momentum telah menyala.

### B. Direktori Aset Logo
Semua aset logo berbasis vektor SVG murni dan tersimpan di `assets/brand/`:

| File | Resolusi / ViewBox | Penggunaan Utama |
| :--- | :--- | :--- |
| `[logo-mark.svg](file:///Volumes/Data/Feri/explore/mula/assets/brand/logo-mark.svg)` | `120x120` | Ikon simbol mandiri, header ringkas, favicon vector. |
| `[logo-mark-dark.svg](file:///Volumes/Data/Feri/explore/mula/assets/brand/logo-mark-dark.svg)` | `120x120` | Ikon simbol kontras tinggi untuk latar gelap (`#0F172A`). |
| `[logo-horizontal.svg](file:///Volumes/Data/Feri/explore/mula/assets/brand/logo-horizontal.svg)` | `380x96` | Navbar utama desktop, splash screen light mode. |
| `[logo-horizontal-dark.svg](file:///Volumes/Data/Feri/explore/mula/assets/brand/logo-horizontal-dark.svg)` | `380x96` | Navbar utama dark mode. |
| `[logo-stacked.svg](file:///Volumes/Data/Feri/explore/mula/assets/brand/logo-stacked.svg)` | `240x240` | Halaman onboarding, welcome modal, *empty state*. |
| `[logo-app-icon.svg](file:///Volumes/Data/Feri/explore/mula/assets/brand/logo-app-icon.svg)` | `512x512` | Maskable PWA app icon untuk Android, iOS, dan Desktop. |
| `[favicon.svg](file:///Volumes/Data/Feri/explore/mula/assets/brand/favicon.svg)` | `32x32` | Favicon browser dan push notification icon. |

### C. Aturan Penggunaan Logo untuk Agent
- **Clearance**: Jaga jarak minimal sebesar 25% dari tinggi logo di sekelilingnya.
- **Ukuran Minimum**: `logo-horizontal` minimal `120px` lebar; `logo-mark` minimal `24px` tinggi.
- **Larangan**: 
  - Jangan memutar orientasi tunas/percik.
  - Jangan menggunakan warna merah menyala sebagai latar logo.
  - Jangan menambahkan bayangan hitam pekat (*harsh black shadow*).

---

## 3. Sistem Desain Token (Design Tokens)

Token desain tersedia dalam format JSON `tokens/design-tokens.json` dan CSS Variables `tokens/tokens.css`.

### A. Palet Warna (Neuro-Inclusive Palette)

```
[ Canvas Neutral ]
#FBFBF9 (Warm Sand Light)    <---- Tidak silau seperti #FFFFFF murni
#0F172A (Midnight Slate Dark)<---- Nyaman untuk mata lelah / sensivitas sensorik

[ Primary Calm: Sage Eucalyptus ]
#2D6A4F (Sage 600 - Grounding)
#3B7A57 (Sage 500 - Calm & Trust)
#DFEDE5 (Sage 100 - Soft Pill / Badge)

[ Catalyst: Warm Amber Dopamine Spark ]
#F59E0B (Amber 500 - Dopamine Trigger)
#FB923C (Apricot - Momentum Energy)
#FFFBEB (Spark 50 - Card Highlight)
#B45309 (Spark Ink - teks pill amber di light, kontras ≥ 4.5:1)
#FBBF24 (Spark Ink - teks pill amber di dark)

[ Permissive Status ]
#10B981 (Success Calm - Micro-step Done)
#6366F1 (Permissive Exit - "Berhenti Sekarang" Tanpa Bersalah)
#E11D48 (Destructive Only - Konfirmasi Hapus Data, BUKAN untuk timeout!)
```

#### Mapping Semantic CSS Variables:
```css
/* Light Mode */
--mula-bg-canvas: #FBFBF9;
--mula-bg-surface: #FFFFFF;
--mula-bg-surface-subtle: #F3F4F0;
--mula-border: #E2E8F0;
--mula-border-strong: #CBD5E1;
--mula-text-primary: #0F172A;
--mula-text-secondary: #475569;
--mula-text-muted: #5F7085;

/* Brand Tokens */
--mula-sage-500: #3B7A57;
--mula-sage-600: #2D6A4F;
--mula-spark-500: #F59E0B;
--mula-spark-apricot: #FB923C;
--mula-spark-ink: #B45309;

/* Dark Mode (.dark) */
--mula-bg-canvas: #0F172A;
--mula-bg-surface: #1E293B;
--mula-bg-surface-subtle: #162032;
--mula-border: #334155;
--mula-text-primary: #F8FAFC;
--mula-text-secondary: #CBD5E1;
--mula-text-muted: #94A3B8;
--mula-sage-500: #52B788;
--mula-spark-ink: #FBBF24;
```

Catatan kontras: pasangan muted/sekunder di atas lolos WCAG AA (≥ 4.5:1) untuk teks kecil pada canvas, surface, dan surface-subtle. Tag memakai `text-mula-sage-dark` di light dan `dark:text-mula-sage` di dark.

**Default tema:** gelap bila `localStorage['mula-theme']` belum ada. Pilihan pengguna (`light`/`dark`) disimpan dan dihormati saat reload. Tema diterapkan sebelum paint lewat inline script di `<head>` agar tidak ada kilatan terang; manifest PWA memakai theme/background `#0F172A`.

### B. Tipografi
- **Family**: 
  - Sans: `'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif`
  - Monospace (Timer): `'JetBrains Mono', 'Fira Code', monospace`
- **Font lokal**: `public/fonts/*.woff2` (subset latin, variable weight) di-`@font-face` dari `src/style.css`; tidak ada permintaan ke Google Fonts sehingga tipografi tetap sama saat offline.
- **Scale**:
  - `text-xs`: 12px (Meta info, tag)
  - `text-sm`: 14px (Subtext, petunjuk instruksi)
  - `text-base`: 16px (Teks tugas standar)
  - `text-xl`: 20px (Judul modal / h2)
  - `text-2xl`: 24px (Judul aplikasi / h1)
  - `timer-display`: 64px - 72px (Countdown 02:00 di Zen Focus Mode)

### C. Radius & Bayangan (Radii & Elevation)
- Sudut harus membulat ramah (*tactile and organic*):
  - Kartu & Modal: `rounded-2xl` (`1.5rem` / `24px`)
  - Tombol & Input: `rounded-xl` (`0.75rem` / `12px`) atau `rounded-full`
  - Chip Tag: `rounded-full`
- Bayangan:
  - `box-shadow: 0 10px 25px -5px rgba(45, 106, 79, 0.08)` (Memberi kedalaman lembut berwarna sage, bukan hitam suram).

### D. Target Sentuh
Semua tombol, ikon, dan baris checkbox memiliki tinggi minimal `2.75rem` (44px). Chip filter memakai `min-h-11`. Input minimal 44px. Link teks (mis. "Hentikan timer") dibungkus `min-h-11` agar area klik tetap nyaman.

---

## 4. Audio Feedback: The Zen Solfeggio Chime

Ketika timer fokus berakhir, aplikasi **TIDAK MENGGUNAKAN** suara alarm buzzer standar yang memicu lonjakan adrenalin / kepanikan. Aplikasi menggunakan synthesizer Web Audio API dengan triad nada harmoni **Solfeggio (528Hz, 660Hz, 792Hz)**.

### Implementasi Wajib untuk Agent:
```typescript
/**
 * Membunyikan gentle chime penutup sesi fokus
 * Bebas dependensi file eksternal (100% offline-ready)
 */
export function playZenChime(): void {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const frequencies = [528, 660, 792]; // Solfeggio triad harmoni
    const now = ctx.currentTime;

    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      // ADSR: Lembut masuk (50ms) dan mereda perlahan (1.8s)
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.18 / (idx + 1), now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 1.85);
    });
  } catch (error) {
    console.warn('AudioContext tidak diizinkan atau tidak didukung:', error);
  }
}
```

---

## 5. Copywriting & Tone of Voice Matrix

AI Agent yang menghasilkan antarmuka, teks tombol, placeholder, dan notifikasi **WAJIB** mematuhi panduan tone of voice ini:

| Kondisi / Event | ❌ JANGAN GUNAKAN (Cortisol / Guilt) | ✅ WAJIB GUNAKAN (Mula Tone) |
| :--- | :--- | :--- |
| **Pengguna ingin berhenti di menit 02:00** | *"Apakah kamu yakin ingin menyerah?"*, *"Tugasmu belum selesai!"* | *"Pilihan tepat! Dua menit awal berhasil kamu lewati. Istirahatlah dengan tenang."* |
| **Empty State (Belum ada tugas)** | *"Kamu belum punya tugas. Ayo jangan bermalas-malasan!"* | *"Pikiranmu sedang penuh? Tulis satu hal kecil yang ingin kamu mulai."* |
| **Guided Breakdown** | *"Pecah tugas besar menjadi target-target sulit."* | *"Apa satu aksi fisik 30 detik yang paling mudah dilakukan sekarang?"* |
| **Tombol Aksi Utama** | *"Submit"*, *"Kerjakan Sekarang"*, *"Deadline"* | *"Mulai 2 Menit"*, *"Nyalakan Momentum"* |
| **Streak Tracker** | *"Streak kamu putus kemarin!"* | *"Setiap awalan baru adalah kemenangan tersendiri."* |

---

## 6. Pola Komponen Inti (Component Blueprints)

### A. The Zen Focus Screen (Timer Fokus)
Saat pengguna menekan **"Mulai 2 Menit"**, seluruh UI dashboard disembunyikan. Yang tampak di layar hanyalah:
1. Satu micro-step tunggal yang sedang dikerjakan.
2. Hitungan mundur `02:00` besar dengan font monospace, dikelilingi Momentum Arc yang mengisi (lihat §6.E).
3. Tombol darurat bebas rasa bersalah: *"Saya Mau Berhenti"*.

```tsx
// Contoh Blueprint Zen Timer
<div className="min-h-screen bg-[var(--mula-bg-canvas)] flex flex-col items-center justify-center p-6 text-center">
  <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 mb-4">
    Langkah 1: Buka dokumen skripsi & ketik 1 kalimat
  </span>

  <div className="font-mono text-7xl font-extrabold tracking-tight text-[var(--mula-sage-600)] dark:text-[var(--mula-sage-500)] my-6">
    {formattedTime}
  </div>

  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-8">
    Hanya fokus pada satu aksi ini. Kamu berhak berhenti sepenuhnya saat bel berbunyi.
  </p>

  <button 
    onClick={handlePermissiveExit}
    className="text-xs text-slate-400 hover:text-slate-600 underline transition-colors"
  >
    Hentikan timer (Bebas rasa bersalah)
  </button>
</div>
```

### B. The Decision Modal (Layar Keputusan Setelah Fokus)
Setelah timer berakhir dan audio chime berbunyi, sajikan modal dengan **2 pilihan setara**:
1. **Opsi berhenti** (`mula-btn-neutral`): permukaan netral dengan border tegas — terlihat aktif, bukan nonaktif. Memberikan validasi positif bahwa pengguna sudah melewati titik tersulit.
2. **Opsi lanjut** (`mula-btn-primary`, amber): mengalihkan ke timer momentum (default 15 menit).

Aturan:
- Kedua tombol memakai lebar penuh, tinggi dan bobot tipografi sama. Perbedaan hanya warna, bukan status.
- Copy menyesuaikan sesi dan durasi: sesi awal memakai "{N} menit pertama…"; setelah momentum memakai "{M} menit fokus…" dengan tombol "Tambah {M} menit lagi" / "Cukup di sini".
- Modal ini `role="alertdialog"` dan tidak bisa ditutup dengan Escape/klik luar; pilihan dibuat sadar.

**Umpan balik pertumbuhan (wajib terlihat di sini):**
- Poin sesi diberikan saat timer selesai, bukan saat tombol pilihan ditekan, agar modal bisa menampilkan perubahan.
- Badge `+1` amber kecil di sudut ilustrasi, baris utama (`… bertambah satu titik.` atau `… naik ke tahap …`), dan baris muted (`Daun · 6 titik lagi menuju Kuncup`).
- Tunas melakukan pop 0.9s saat badge muncul; kedua tombol tetap aktif sejak awal. Reduced motion: teks dan badge tetap tampil tanpa animasi.
- Jika pengguna menamai tunas, pakai namanya; tanpa nama gunakan `Benihmu` pada tahap Biji dan `Tunasmu` setelahnya. Jangan bilang "tumbuh" saat tahapnya belum berubah.

### C. Jam & Tanggal di Dashboard
Tanggal dan jam adalah informasi ambient, bukan aksi — jangan taruh di kluster tombol atau menempel di samping judul.
- **Posisi**: satu baris meta di atas chip filter. Tanggal + jam di kiri, hitungan momentum di kanan bila ada. Bukan di samping "Mula" dan bukan baris baru di dalam header.
- **Isi**: `Rabu, 9 Des · 08.42`.
- **Ukuran & font**: `text-xs` (12px), jam memakai `font-mono` (JetBrains Mono), `tabular-nums`.
- **Warna**: `text-mula-text-muted` (lolos 4.5:1 di light & dark), bobot `medium` untuk jam.
- **Format**: `HH.MM` 24 jam mengikuti `id-ID` (mis. `08.42`), diperbarui tiap 15 detik dan saat tab kembali aktif.
- **Aksesibilitas**: jam memakai elemen `<time>` dengan `datetime` lokal.
- Alasan: menghindari dua jam berdekatan (jam OS di status bar vs jam aplikasi) dan memberi konteks "hari ini" untuk label due; task app dipakai oleh orang dengan *time-blindness*.

### D. Status Due pada Kartu Tugas
Urgensi di Mula adalah **kejelasan jarak waktu + izin untuk mulai**, bukan tekanan. Karena itu tidak ada merah, tidak ada alarm, dan tidak ada teks menghakimi.

| Level | Kondisi | Ornamen | Label |
| :--- | :--- | :--- | :--- |
| `calm` | > 3 hari | — | `8 Des · 14.00` (muted) |
| `soon` | 1–3 hari | Garis rambut 2px gradien amber→apricot (35%) + titik amber 6px | `Besok · 14.00` / `2 hari lagi · 14.00` |
| `today` | hari kalender sama | Garis rambut 90%, sapuan `spark-soft` tipis, pill amber-soft, denyut halus 2.4s **hanya kartu terdekat** | `Hari ini · 14.00` |
| `overdue` | sebelum hari ini | Garis rambut 70%, outline apricot, ikon busur terbuka, tanpa animasi | `Lewat 2 hari` |

- Warna teks pill memakai `--mula-spark-ink` (bukan `spark-500`) agar lolos kontras 4.5:1.
- Kartu `today`/`overdue` dipin ke atas daftar; sisanya mempertahankan urutan `createdAt`.
- Status tidak boleh disampaikan lewat warna saja: selalu ada label teks dan `aria-label` kalimat lengkap.
- Copy contoh: *"Hari ini · 14.00 — masih ada ruang untuk mulai."* / *"Lewat 2 hari. Belum terlambat untuk satu langkah kecil."*

### E. Momentum Arc (Zen Focus)
Timer digit tetap elemen utama; busur adalah lapisan rasa.

- Busur SVG mengelilingi digit, mulai dari celah kecil (seperti bukaan 1/30 pada logo) dan **mengisi** menuju lingkaran penuh. Jangan membuat busur yang mengosongkan waktu.
- Titik cahaya kecil berada di ujung busur; ia bergerak mengikuti progres. Jangan memakai tunas sebagai titik berputar (aturan logo: tunas tidak diputar).
- 10 detik terakhir: titik dan busur berubah apricot; tidak pernah merah. Decision modal lalu muncul dengan animasi mekar 600ms pada ilustrasi tunas.
- Stroke track 3–4px, opacity rendah; digit 64–72px (token `text-timer` / `text-timer-lg`), monospace, `role="timer"`.
- Transisi `stroke-dashoffset 1s linear` mengikuti tick worker. Tidak ada animasi JavaScript per frame.
- `prefers-reduced-motion`: tanpa transisi, denyut, atau mekar; busur tetap menampilkan progres statis.

### F. Tunas Mula
Maskot Mula adalah **tunas yang sudah ada di logo**, bukan karakter baru. Tidak perlu wajah; ekspresi datang dari postur dan gerak.

- Tahap: **Biji** (0–4), **Tunas** (5–14), **Daun** (15–39), **Kuncup** (40–79), **Mekar** (80+).
- Poin: +1 per sesi fokus yang selesai, +1 per langkah mikro yang berubah belum→selesai. Monoton; tidak ada layu, lapar, atau penalti idle.
- Satu ilustrasi SVG inline dengan grup daun yang ditampilkan sesuai tahap (`data-stage`). Warna memakai token sage/amber; tanpa aset raster.
- Tempat muncul: decision modal (dengan badge `+1` dan baris pertumbuhan), empty state, footer Zen (kecil, muted), dan hero **Tunasmu** di Settings. **Tidak** di dashboard.
- Settings: hero di paling atas modal, ring yang mengisi sesuai progres ke tahap berikutnya, ukuran ±112px di ponsel / ±144px di layar lebar (bukan 256px ala Zen). Di dalam modal, skala Zen akan menghabiskan ruang Timer/Notifikasi/Data. Ring harus punya makna (progres), bukan ring kosong.
- Copy Settings: *"Tunas tumbuh dari langkah kecil. Ia tidak bisa layu, dan tidak menuntut apa pun."* Nama opsional maks 20 karakter.

### G. Quick Add Composer (T0 → T1 → T2)
- **T0**: satu baris. Tombol opsi (ikon chevron, 44px), input judul, tombol tambah amber (44px). Tidak ada label atau baris opsi yang selalu terlihat.
- **T1**: tombol opsi membuka tag + target waktu di kartu yang sama (`aria-expanded` + `aria-controls`). Escape menutupnya. Setelah simpan, form mengosongkan judul dan menutup opsi.
- Setelah simpan, tombol tambah berubah menjadi centang ±1.2 detik, karena di ponsel tugas baru masuk ke atas daftar dan mungkin tidak terlihat. Tidak ada auto-scroll.
- **T2**: modal edit untuk judul, tag, target waktu, dan langkah kecil.
- **Ponsel (<640px)**: composer `position: fixed` di bawah, latar canvas + blur, garis rambut atas, `padding-bottom: env(safe-area-inset-bottom)`, `z-index` di bawah bilah Urungkan (40) dan modal (50). Daftar diberi `padding-bottom` ±160px.
- **Layar ≥640px**: composer menjadi kartu statis di atas daftar; label "Opsi lainnya" terlihat.
- Bahasa: amber hanya pada tombol tambah (momen spark), bukan seluruh bar.

### H. Langkah Kecil di Kartu Tugas
Langit-langit kartu dijaga rendah: daftar langkah tidak perlu selalu terbuka.

- **1 langkah**: tampil apa adanya (checkbox + judul), tanpa toggle.
- **≥2 langkah, collapsed (default)**: satu baris berisi **langkah pertama yang belum selesai** (dipotong `line-clamp-1`) + checkbox + tombol `done/total` + chevron. Baris tetap bisa dicentang; setelah dicentang, baris berganti ke langkah berikutnya dan hitungan naik.
- **Expanded**: header `N dari M langkah` + tombol "Sembunyikan" + seluruh langkah. Toggle memakai `aria-expanded`/`aria-controls`, 44px, chevron berputar halus (tanpa transisi saat reduced motion). State expand per sesi, bukan preferensi permanen.
- **Semua selesai**: baris terakhir tetap tampil dengan coretan + `M/M`; daftar bisa dibuka untuk meninjau.
- **0 langkah**: satu ghost row `＋ Satu langkah kecil, kalau mau` (12px muted, 44px, ikon plus). Hanya di **satu kartu**: kartu pertama tanpa langkah pada daftar yang terlihat, dan **tidak** untuk tugas `overdue`. Tap membuka modal edit dengan satu langkah kosong sudah ditambahkan dan difokuskan.
- Jangan membuat seluruh kartu bisa diklik untuk expand (bentrok dengan checkbox, Mulai, edit, hapus). Jangan memakai copy "belum ada langkah" atau badge/dot peringatan.

---

## 7. Checklist Implementasi untuk AI Agent

Sebelum menyelesaikan tugas pembuatan komponen atau halaman, verifikasi hal-hal berikut:
- [ ] Apakah warna latar menggunakan `--mula-bg-canvas` (`#FBFBF9`) bukan `#FFFFFF` murni di light mode?
- [ ] Apakah tombol aksi utama memakai token Warm Amber (`#F59E0B`) atau Sage (`#2D6A4F`), dengan amber disimpan untuk momen "spark" (tambah tugas cepat, ajakan momentum), bukan setiap kartu?
- [ ] Apakah ada teks yang memicu rasa bersalah (*guilt/shame*)? Jika ada, ganti segera dengan tone permisif.
- [ ] Apakah timer countdown menggunakan font monospace (`JetBrains Mono` / monospace)?
- [ ] Apakah durasi sesi awal dan momentum dibaca dari pengaturan (default 2 & 15 menit), bukan angka hard-coded di copy maupun logika?
- [ ] Apakah sudut komponen menggunakan radius minimal `12px` (`rounded-xl`) atau `24px` (`rounded-2xl`)?
- [ ] Apakah interaksi audio menggunakan fungsi `playZenChime()` berbasis Web Audio API tanpa dependensi file mp3 eksternal?
- [ ] Apakah komponen responsif dan berfungsi dalam status *offline* PWA?
- [ ] Apakah setiap input punya `<label for>` (atau `aria-label`) dan setiap target sentuh minimal 44px?
- [ ] Apakah modal memakai `role="dialog"`/`alertdialog` + `aria-modal`, fokus masuk saat dibuka, Escape menutup (kecuali decision), dan scroll latar terkunci?
- [ ] Apakah teks kecil memakai token `--mula-text-muted`/`--mula-text-secondary` yang lolos kontras 4.5:1?
- [ ] Apakah status due memakai amber/`spark-ink` (bukan merah) dan selalu punya label teks selain warna?
- [ ] Apakah busur Zen mengisi waktu (bukan mengosongkan) dan digit tetap `role="timer"` satu-satunya sumber waktu?
- [ ] Apakah pertumbuhan tunas monoton (tidak berkurang saat tugas dihapus) dan tidak muncul di dashboard?
- [ ] Apakah composer ponsel menghormati safe-area dan tidak tertutup bilah Urungkan?
- [ ] Apakah jam berada di baris meta (bukan di samping judul) dan decision modal menampilkan baris pertumbuhan sebelum pilihan?
- [ ] Apakah kartu dengan ≥2 langkah collapsed ke satu baris, toggle 44px punya `aria-expanded`, dan ghost step muncul di maksimal satu kartu non-overdue?
