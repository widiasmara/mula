import { describe, it, expect } from 'vitest';
import { stageFor, stageProgress } from '../src/growth.js';

describe('growth stages', () => {
  it('starts as a seed', () => {
    const g = stageFor(0);
    expect(g.name).toBe('Biji');
    expect(g.stage).toBe(0);
    expect(g.nextAt).toBe(5);
    expect(g.remaining).toBe(5);
  });

  it('moves to tunas at 5 points', () => {
    expect(stageFor(4).name).toBe('Biji');
    expect(stageFor(4).remaining).toBe(1);
    expect(stageFor(5).name).toBe('Tunas');
    expect(stageFor(5).remaining).toBe(10);
  });

  it('moves through daun, kuncup, and mekar', () => {
    expect(stageFor(15).name).toBe('Daun');
    expect(stageFor(39).name).toBe('Daun');
    expect(stageFor(39).remaining).toBe(1);
    expect(stageFor(40).name).toBe('Kuncup');
    expect(stageFor(80).name).toBe('Mekar');
    expect(stageFor(80).nextAt).toBe(null);
    expect(stageFor(80).remaining).toBe(0);
  });

  it('never goes below zero', () => {
    expect(stageFor(-10).points).toBe(0);
    expect(stageFor(NaN).points).toBe(0);
    expect(stageFor(undefined).name).toBe('Biji');
  });

  it('reports progress toward the next stage', () => {
    expect(stageFor(2).fromAt).toBe(0);
    expect(stageProgress(0)).toBe(0);
    expect(stageProgress(2)).toBeCloseTo(0.4);
    expect(stageProgress(5)).toBe(0);
    expect(stageProgress(10)).toBeCloseTo(0.5);
    expect(stageProgress(79)).toBeLessThan(1);
    expect(stageProgress(80)).toBe(1);
    expect(stageProgress(200)).toBe(1);
  });
});
