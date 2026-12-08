export function nextRemaining(current) {
  return current - 1;
}
export function isDone(remaining) {
  return remaining <= 0;
}

/**
 * Progres 0..1 dari waktu yang sudah berjalan.
 * Dipakai busur Zen yang mengisi (bukan mengosongkan).
 */
export function progressOf(remaining, total) {
  const r = Number(remaining);
  const t = Number(total);
  if (!Number.isFinite(r) || !Number.isFinite(t) || t <= 0) return 0;
  const p = 1 - r / t;
  if (!Number.isFinite(p)) return 0;
  return Math.min(1, Math.max(0, p));
}