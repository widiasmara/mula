import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import {
  db, loadTasks, createTask, addSubtask, addSession, toggleSubtask,
  loadProfile, saveProfile, creditGrowth, mergeProfile
} from '../src/db.js';

beforeEach(async () => {
  await db.tasks.clear();
  await db.meta.clear();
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

  it('returns the previous completion state when toggling', async () => {
    const t = await createTask('Toggle state');
    const sub = await addSubtask(t.id, 'Langkah');
    expect(await toggleSubtask(t.id, sub.id)).toEqual({ wasCompleted: false, completed: true });
    expect(await toggleSubtask(t.id, sub.id)).toEqual({ wasCompleted: true, completed: false });
    expect(await toggleSubtask(t.id, 'tidak-ada')).toBe(null);
  });

  it('starts with an empty growth profile', async () => {
    const profile = await loadProfile();
    expect(profile.points).toBe(0);
    expect(profile.name).toBe('');
  });

  it('credits growth monotonically', async () => {
    expect((await creditGrowth(2)).points).toBe(2);
    expect((await creditGrowth(3)).points).toBe(5);
    expect((await creditGrowth(-10)).points).toBe(5);
    expect((await creditGrowth(0)).points).toBe(5);
  });

  it('saves and trims the tunas name', async () => {
    const profile = await saveProfile({ name: '  Bimo  ' });
    expect(profile.name).toBe('Bimo');
    expect((await loadProfile()).name).toBe('Bimo');
  });

  it('merges imported profile without shrinking growth', async () => {
    await creditGrowth(10);
    const merged = await mergeProfile({ points: 4, name: 'Awal' });
    expect(merged.points).toBe(10);
    expect(merged.name).toBe('Awal');

    const named = await mergeProfile({ points: 12, name: 'Bimo' });
    expect(named.points).toBe(12);
    expect(named.name).toBe('Awal');
  });
});