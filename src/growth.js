export const GROWTH_STAGES = [
  { stage: 0, name: 'Biji', at: 0 },
  { stage: 1, name: 'Tunas', at: 5 },
  { stage: 2, name: 'Daun', at: 15 },
  { stage: 3, name: 'Kuncup', at: 40 },
  { stage: 4, name: 'Mekar', at: 80 }
];

/**
 * Tahap tunas dari jumlah poin pertumbuhan (monoton, tidak pernah turun).
 * Poin dihitung dari sesi fokus selesai + langkah mikro yang selesai.
 */
export function stageFor(points) {
  const n = Math.max(0, Math.floor(Number(points) || 0));
  let index = 0;
  for (let i = 0; i < GROWTH_STAGES.length; i++) {
    if (n >= GROWTH_STAGES[i].at) index = i;
  }

  const current = GROWTH_STAGES[index];
  const next = GROWTH_STAGES[index + 1] || null;

  return {
    stage: current.stage,
    name: current.name,
    points: n,
    fromAt: current.at,
    nextAt: next ? next.at : null,
    nextName: next ? next.name : null,
    remaining: next ? next.at - n : 0
  };
}

/**
 * Progres 0..1 menuju tahap berikutnya, dipakai busur kecil di Settings.
 * Tahap terakhir selalu penuh.
 */
export function stageProgress(points) {
  const g = stageFor(points);
  if (g.nextAt === null) return 1;
  const span = g.nextAt - g.fromAt;
  if (!(span > 0)) return 1;
  return Math.min(1, Math.max(0, (g.points - g.fromAt) / span));
}
