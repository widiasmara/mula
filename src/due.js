const DAY_MS = 24 * 60 * 60 * 1000;

const absoluteDate = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short'
});

/**
 * Awal hari kalender lokal. Dipakai agar "Hari ini" tetap benar
 * walau selisih dua timestamp kurang dari 24 jam.
 */
function startOfLocalDay(value) {
  const d = new Date(value);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function formatTime(date) {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}.${m}`;
}

const NONE = Object.freeze({ level: 'none', days: null, label: '', spoken: '' });

/**
 * Mengubah targetDate menjadi state urgensi yang dipakai kartu tugas.
 * level: 'none' | 'calm' | 'soon' | 'today' | 'overdue'
 */
export function getDueState(targetDate, now = Date.now()) {
  if (!targetDate) return { ...NONE };

  const due = new Date(targetDate);
  const dueMs = due.getTime();
  if (!Number.isFinite(dueMs)) return { ...NONE };

  const nowMs = Number.isFinite(now) ? now : Date.now();
  const days = Math.round((startOfLocalDay(dueMs) - startOfLocalDay(nowMs)) / DAY_MS);
  const time = formatTime(due);

  if (days < 0) {
    const n = Math.abs(days);
    return {
      level: 'overdue',
      days,
      label: `Lewat ${n} hari`,
      spoken: `Target waktu lewat ${n} hari`
    };
  }
  if (days === 0) {
    return {
      level: 'today',
      days,
      label: `Hari ini · ${time}`,
      spoken: `Target waktu hari ini pukul ${time}`
    };
  }
  if (days === 1) {
    return {
      level: 'soon',
      days,
      label: `Besok · ${time}`,
      spoken: `Target waktu besok pukul ${time}`
    };
  }
  if (days <= 3) {
    return {
      level: 'soon',
      days,
      label: `${days} hari lagi · ${time}`,
      spoken: `Target waktu ${days} hari lagi pukul ${time}`
    };
  }

  const datePart = absoluteDate.format(due);
  return {
    level: 'calm',
    days,
    label: `${datePart} · ${time}`,
    spoken: `Target waktu ${datePart} pukul ${time}`
  };
}

/**
 * Prioritas tampilan: tugas hari ini / lewat dipin ke atas,
 * sisanya mempertahankan urutan asal (createdAt terbaru).
 */
export function duePriority(targetDate, now = Date.now()) {
  const { level } = getDueState(targetDate, now);
  return level === 'today' || level === 'overdue' ? 0 : 1;
}
