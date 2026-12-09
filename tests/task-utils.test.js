import { describe, it, expect } from 'vitest';
import { pickNextSubtask, summarizeSteps } from '../src/task-utils.js';

describe('pickNextSubtask', () => {
  it('returns first incomplete subtask, skipping completed ones', () => {
    const task = {
      title: 'Besar',
      subtasks: [
        { id: 'a', title: 'Langkah 1', completed: true },
        { id: 'b', title: 'Langkah 2', completed: false },
        { id: 'c', title: 'Langkah 3', completed: false }
      ]
    };
    expect(pickNextSubtask(task).id).toBe('b');
  });

  it('returns null when all subtasks completed or none exist', () => {
    expect(pickNextSubtask({ subtasks: [{ id: 'a', completed: true }] })).toBeNull();
    expect(pickNextSubtask({ subtasks: [] })).toBeNull();
    expect(pickNextSubtask({})).toBeNull();
  });
});

describe('summarizeSteps', () => {
  const mixed = {
    subtasks: [
      { id: 'a', title: 'Satu', completed: true },
      { id: 'b', title: 'Dua', completed: false },
      { id: 'c', title: 'Tiga', completed: false }
    ]
  };

  it('counts total and done, and picks the first incomplete step', () => {
    const summary = summarizeSteps(mixed);
    expect(summary.total).toBe(3);
    expect(summary.done).toBe(1);
    expect(summary.next.id).toBe('b');
  });

  it('falls back to the last step when everything is complete', () => {
    const summary = summarizeSteps({ subtasks: mixed.subtasks.map(s => ({ ...s, completed: true })) });
    expect(summary.done).toBe(3);
    expect(summary.next.id).toBe('c');
  });

  it('handles a single step and no steps', () => {
    expect(summarizeSteps({ subtasks: [{ id: 'a', completed: false }] }).next.id).toBe('a');
    expect(summarizeSteps({ subtasks: [] })).toEqual({ total: 0, done: 0, next: null });
    expect(summarizeSteps({})).toEqual({ total: 0, done: 0, next: null });
  });
});
