const MAX_TASKS = 5000;
const MAX_PROFILE_NAME = 20;

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeProfile(profile) {
  const points = Number(profile?.points);
  return {
    points: Number.isFinite(points) ? Math.max(0, Math.floor(points)) : 0,
    name: typeof profile?.name === 'string' ? profile.name.trim().slice(0, MAX_PROFILE_NAME) : ''
  };
}

/**
 * Bentuk berkas cadangan yang stabil. Versi dinaikkan bila skema berubah.
 * v2 menambahkan profil tunas (poin pertumbuhan + nama).
 */
export function serializeBackup(tasks, profile) {
  return {
    app: 'mula',
    version: 2,
    exportedAt: new Date().toISOString(),
    profile: normalizeProfile(profile),
    tasks: Array.isArray(tasks) ? tasks : []
  };
}

/**
 * Validasi + normalisasi isi berkas cadangan.
 * Menerima v1 (`{ tasks }`) maupun v2 (`{ tasks, profile }`), juga array task langsung.
 * Mengembalikan `{ tasks, profile }`.
 * Melempar Error dengan pesan yang bisa ditampilkan ke pengguna.
 */
export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (_) {
    throw new Error('Berkas bukan JSON yang valid.');
  }

  const list = Array.isArray(data) ? data : isObject(data) ? data.tasks : null;
  if (!Array.isArray(list)) {
    throw new Error('Struktur cadangan tidak dikenali.');
  }

  const tasks = list
    .filter((t) => isObject(t) && typeof t.id === 'string' && t.id && typeof t.title === 'string')
    .slice(0, MAX_TASKS)
    .map((t) => {
      const createdAt = Number.isFinite(t.createdAt) ? t.createdAt : Date.now();
      return {
        ...t,
        id: t.id,
        title: t.title,
        notes: typeof t.notes === 'string' ? t.notes : '',
        tags: Array.isArray(t.tags) ? t.tags.filter((tag) => typeof tag === 'string') : [],
        targetDate: typeof t.targetDate === 'string' ? t.targetDate : null,
        status: typeof t.status === 'string' ? t.status : 'todo',
        source: typeof t.source === 'string' ? t.source : 'manual',
        externalId: typeof t.externalId === 'string' ? t.externalId : null,
        subtasks: Array.isArray(t.subtasks)
          ? t.subtasks.filter((s) => isObject(s) && typeof s.id === 'string')
          : [],
        sessions: Array.isArray(t.sessions) ? t.sessions.filter(isObject) : [],
        createdAt,
        updatedAt: Number.isFinite(t.updatedAt) ? t.updatedAt : createdAt
      };
    });

  if (!tasks.length) {
    throw new Error('Tidak ada tugas valid di berkas ini.');
  }

  return {
    tasks,
    profile: normalizeProfile(isObject(data) && !Array.isArray(data) ? data.profile : undefined)
  };
}
