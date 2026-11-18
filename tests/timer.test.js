import { describe, it, expect } from 'vitest';
import { nextRemaining, isDone } from '../src/timer-core.js';

describe('timer core', () => {
  it('decrements', () => {
    expect(nextRemaining(120)).toBe(119);
  });
  it('done at 0 or below', () => {
    expect(isDone(0)).toBe(true);
    expect(isDone(1)).toBe(false);
  });
});