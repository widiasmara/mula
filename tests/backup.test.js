import { describe, it, expect } from 'vitest';
import { serializeBackup, parseBackup } from '../src/backup.js';

describe('backup', () => {
  it('round-trips tasks through serialize + parse', () => {
    const tasks = [
      { id: 't1', title: 'Skripsi', tags: ['#skripsi'], subtasks: [], sessions: [], createdAt: 1, updatedAt: 1 }
    ];
    const parsed = parseBackup(JSON.stringify(serializeBackup(tasks)));
    expect(parsed).toHaveLength(1);
    expect(parsed[0].title).toBe('Skripsi');
    expect(parsed[0].tags).toEqual(['#skripsi']);
  });

  it('accepts a bare array and fills missing fields', () => {
    const parsed = parseBackup(JSON.stringify([{ id: 'a', title: 'Tanpa meta' }]));
    expect(parsed[0].status).toBe('todo');
    expect(parsed[0].source).toBe('manual');
    expect(parsed[0].subtasks).toEqual([]);
    expect(typeof parsed[0].createdAt).toBe('number');
  });

  it('rejects invalid input', () => {
    expect(() => parseBackup('bukan json')).toThrow(/JSON/);
    expect(() => parseBackup('{"foo":1}')).toThrow(/Struktur/);
    expect(() => parseBackup('{"tasks":[]}')).toThrow(/Tidak ada tugas/);
  });

  it('drops tasks without id or title', () => {
    const parsed = parseBackup(JSON.stringify([{ id: '', title: 'x' }, { id: 'ok', title: 'valid' }]));
    expect(parsed.map((t) => t.id)).toEqual(['ok']);
  });
});
