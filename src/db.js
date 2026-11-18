import Dexie from 'dexie';

export const db = new Dexie('mula');

db.version(1).stores({
  tasks: 'id, status, targetDate, createdAt'
});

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
  if (!task) return;
  task.subtasks = task.subtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s);
  await db.tasks.put({ ...task, updatedAt: Date.now() });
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