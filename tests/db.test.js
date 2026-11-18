import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db, loadTasks, createTask, addSubtask, addSession, toggleSubtask } from '../src/db.js';

beforeEach(async () => {
  await db.tasks.clear();
});

describe('Dexie db', () => {
  it('creates and loads task', async () => {
    const t = await createTask('Test', ['#a'], '2025-01-01T00:00:00.000Z');
    const list = await loadTasks();
    expect(list.length).toBe(1);
    expect(list[0].title).toBe('Test');
    expect(list[0].tags).toContain('#a');
  });

  it('toggles subtask completion and persists it', async () => {
    const t = await createTask('Toggle');
    const sub = await addSubtask(t.id, 'Langkah');
    await toggleSubtask(t.id, sub.id);
    let list = await loadTasks();
    expect(list[0].subtasks[0].completed).toBe(true);
    await toggleSubtask(t.id, sub.id);
    list = await loadTasks();
    expect(list[0].subtasks[0].completed).toBe(false);
  });

  it('adds subtask and session', async () => {
    const t = await createTask('Task2');
    const sub = await addSubtask(t.id, 'Buka docs', true);
    expect(sub.isFirstStep).toBe(true);
    await addSession(t.id, { id: 's1', startedAt: 1, durationSeconds: 120, outcome: 'stopped_at_2min' });
    const list = await loadTasks();
    expect(list[0].subtasks.length).toBe(1);
    expect(list[0].sessions.length).toBe(1);
  });
});