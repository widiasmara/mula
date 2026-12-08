import { describe, it, expect } from 'vitest';
import { nextRemaining, isDone, progressOf } from '../src/timer-core.js';

describe('timer core', () => {
  it('decrements', () => {
    expect(nextRemaining(120)).toBe(119);
  });
  it('done at 0 or below', () => {
    expect(isDone(0)).toBe(true);
    expect(isDone(1)).toBe(false);
  });
  it('computes progress from remaining time', () => {
    expect(progressOf(120, 120)).toBe(0);
    expect(progressOf(60, 120)).toBe(0.5);
    expect(progressOf(0, 120)).toBe(1);
  });
  it('clamps invalid progress', () => {
    expect(progressOf(10, 0)).toBe(0);
    expect(progressOf(-5, 120)).toBe(1);
    expect(progressOf(500, 120)).toBe(0);
    expect(progressOf(NaN, 120)).toBe(0);
  });
});