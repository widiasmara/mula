export function pickNextSubtask(task) {
  const subs = Array.isArray(task?.subtasks) ? task.subtasks : [];
  return subs.find((s) => !s.completed) || null;
}

/**
 * Ringkasan langkah untuk kartu tugas.
 * `next` = langkah pertama yang belum selesai; bila semua selesai,
 * pakai langkah terakhir agar kartu tetap punya satu baris yang bisa dicentang.
 */
export function summarizeSteps(task) {
  const subs = Array.isArray(task?.subtasks) ? task.subtasks : [];
  const total = subs.length;
  const done = subs.filter((s) => s.completed).length;
  const next = subs.find((s) => !s.completed) || subs[total - 1] || null;
  return { total, done, next };
}
