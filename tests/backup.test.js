import { describe, it, expect } from 'vitest';
import { serializeBackup, parseBackup } from '../src/backup.js';

describe('backup', () => {
  it('round-trips tasks and profile through serialize + parse', () => {
    const tasks = [
      { id: 't1', title: 'Skripsi', tags: ['#skripsi'], subtasks: [], sessions: [], createdAt: 1, updatedAt: 1 }
    ];
    const parsed = parseBackup(JSON.stringify(serializeBackup(tasks, { points: 12, name: ' Bimo ' })));
    expect(parsed.tasks).toHaveLength(1);
    expect(parsed.tasks[0].title).toBe('Skripsi');
    expect(parsed.tasks[0].tags).toEqual(['#skripsi']);
    expect(parsed.profile).toEqual({ points: 12, name: 'Bimo' });
  });

  it('serializes a stable v2 payload', () => {
    const payload = serializeBackup([], { points: -3, name: 'x'.repeat(40) });
    expect(payload.app).toBe('mula');
    expect(payload.version).toBe(2);
    expect(payload.profile.points).toBe(0);
    expect(payload.profile.name).toHaveLength(20);
  });

  it('accepts a bare array and fills missing fields', () => {
    const parsed = parseBackup(JSON.stringify([{ id: 'a', title: 'Tanpa meta' }]));
    expect(parsed.tasks[0].status).toBe('todo');
    expect(parsed.tasks[0].source).toBe('manual');
    expect(parsed.tasks[0].subtasks).toEqual([]);
    expect(typeof parsed.tasks[0].createdAt).toBe('number');
    expect(parsed.profile).toEqual({ points: 0, name: '' });
  });

  it('accepts v1 backups without a profile', () => {
    const parsed = parseBackup(JSON.stringify({ app: 'mula', version: 1, tasks: [{ id: 'a', title: 'Lama' }] }));
    expect(parsed.tasks).toHaveLength(1);
    expect(parsed.profile).toEqual({ points: 0, name: '' });
  });

  it('rejects invalid input', () => {
    expect(() => parseBackup('bukan json')).toThrow(/JSON/);
    expect(() => parseBackup('{"foo":1}')).toThrow(/Struktur/);
    expect(() => parseBackup('{"tasks":[]}')).toThrow(/Tidak ada tugas/);
  });

  it('drops tasks without id or title', () => {
    const parsed = parseBackup(JSON.stringify([{ id: '', title: 'x' }, { id: 'ok', title: 'valid' }]));
    expect(parsed.tasks.map((t) => t.id)).toEqual(['ok']);
  });
});
