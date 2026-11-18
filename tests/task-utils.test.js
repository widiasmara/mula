import { describe, it, expect } from 'vitest';
import { pickNextSubtask } from '../src/task-utils.js';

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
