import Dexie from 'dexie';

export const db = new Dexie('mula');

db.version(1).stores({
  tasks: 'id, status, targetDate, createdAt'
});

// v2: profil pertumbuhan tunas (poin monoton + nama opsional).
db.version(2).stores({
  tasks: 'id, status, targetDate, createdAt',
  meta: 'key'
});

const ROOT_PROFILE_KEY = 'profile';
const MAX_PROFILE_NAME = 20;

function normalizeProfile(record) {
  const points = Number(record?.points);
  return {
    points: Number.isFinite(points) ? Math.max(0, Math.floor(points)) : 0,
    name: typeof record?.name === 'string' ? record.name.slice(0, MAX_PROFILE_NAME) : '',
    updatedAt: Number.isFinite(record?.updatedAt) ? record.updatedAt : 0
  };
}

function uuid() {
  return (crypto.randomUUID && crypto.randomUUID()) || (Math.random().toString(36).slice(2) + Date.now().toString(36));
}

export async function loadTasks() {
  return db.tasks.orderBy('createdAt').reverse().toArray();
}

export async function createTask(title, tags = [], targetDate = null) {
  const now = Date.now();
  const task = {
    id: uuid(),
    title,
    notes: '',
    tags,
    targetDate,
    source: 'manual',
    externalId: null,
    status: 'todo',
    subtasks: [],
    sessions: [],
    createdAt: now,
    updatedAt: now
  };
  await db.tasks.add(task);
  return task;
}

export async function updateTask(id, patch) {
  await db.tasks.update(id, { ...patch, updatedAt: Date.now() });
}

export async function deleteTask(id) {
  await db.tasks.delete(id);
}

export async function addSubtask(taskId, title, isFirstStep = false) {
  const task = await db.tasks.get(taskId);
  if (!task) return null;
  const sub = { id: uuid(), title, isFirstStep, completed: false, order: task.subtasks.length };
  task.subtasks = [...task.subtasks, sub];
  await db.tasks.put({ ...task, updatedAt: Date.now() });
  return sub;
}

export async function toggleSubtask(taskId, subtaskId) {
  const task = await db.tasks.get(taskId);
  if (!task) return null;
  let wasCompleted = null;
  task.subtasks = task.subtasks.map(s => {
    if (s.id !== subtaskId) return s;
    wasCompleted = !!s.completed;
    return { ...s, completed: !s.completed };
  });
  await db.tasks.put({ ...task, updatedAt: Date.now() });
  if (wasCompleted === null) return null;
  return { wasCompleted, completed: !wasCompleted };
}

export async function loadProfile() {
  return normalizeProfile(await db.meta.get(ROOT_PROFILE_KEY));
}

export async function saveProfile(patch = {}) {
  return db.transaction('rw', db.meta, async () => {
    const current = await loadProfile();
    const next = {
      key: ROOT_PROFILE_KEY,
      points: Number.isFinite(Number(patch.points))
        ? Math.max(0, Math.floor(Number(patch.points)))
        : current.points,
      name: typeof patch.name === 'string'
        ? patch.name.trim().slice(0, MAX_PROFILE_NAME)
        : current.name,
      updatedAt: Date.now()
    };
    await db.meta.put(next);
    return normalizeProfile(next);
  });
}

/**
 * Menambah poin pertumbuhan. Nilai tidak pernah berkurang,
 * dan pemanggilan dengan delta <= 0 diabaikan.
 */
export async function creditGrowth(delta = 1) {
  const amount = Number(delta);
  if (!Number.isFinite(amount) || amount <= 0) return loadProfile();
  return db.transaction('rw', db.meta, async () => {
    const current = await loadProfile();
    const next = {
      key: ROOT_PROFILE_KEY,
      points: current.points + Math.floor(amount),
      name: current.name,
      updatedAt: Date.now()
    };
    await db.meta.put(next);
    return normalizeProfile(next);
  });
}

/**
 * Menggabungkan profil dari cadangan tanpa memundurkan pertumbuhan.
 */
export async function mergeProfile(imported = {}) {
  const current = await loadProfile();
  const importedPoints = Number.isFinite(Number(imported.points))
    ? Math.max(0, Math.floor(Number(imported.points)))
    : 0;
  const importedName = typeof imported.name === 'string'
    ? imported.name.trim().slice(0, MAX_PROFILE_NAME)
    : '';
  return saveProfile({
    points: Math.max(current.points, importedPoints),
    name: current.name || importedName
  });
}

export async function addSession(taskId, session) {
  const task = await db.tasks.get(taskId);
  if (!task) return;
  task.sessions = [...(task.sessions || []), session];
  await db.tasks.put({ ...task, updatedAt: Date.now() });
}

export async function replaceTasks(tasks) {
  await db.tasks.bulkPut(tasks);
}