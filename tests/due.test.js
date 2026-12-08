import { describe, it, expect } from 'vitest';
import { getDueState, duePriority } from '../src/due.js';

const local = (y, m, d, h = 9, min = 0) => new Date(y, m - 1, d, h, min).getTime();

describe('due state', () => {
  it('returns none without a target date', () => {
    expect(getDueState(null, local(2026, 12, 8)).level).toBe('none');
    expect(getDueState('', local(2026, 12, 8)).level).toBe('none');
  });

  it('treats invalid dates as none', () => {
    expect(getDueState('bukan-tanggal', local(2026, 12, 8)).level).toBe('none');
  });

  it('uses local calendar days for today', () => {
    const now = local(2026, 12, 8, 0, 1);
    const state = getDueState('2026-12-08T23:59', now);
    expect(state.level).toBe('today');
    expect(state.label).toBe('Hari ini · 23.59');
  });

  it('labels tomorrow and the next few days as soon', () => {
    const now = local(2026, 12, 8, 9, 0);
    expect(getDueState('2026-12-09T14:00', now).label).toBe('Besok · 14.00');
    expect(getDueState('2026-12-10T14:00', now).level).toBe('soon');
    expect(getDueState('2026-12-11T14:00', now).label).toBe('3 hari lagi · 14.00');
  });

  it('stays calm beyond three days', () => {
    const now = local(2026, 12, 8, 9, 0);
    const state = getDueState('2026-12-12T14:00', now);
    expect(state.level).toBe('calm');
    expect(state.label).toContain('· 14.00');
  });

  it('flags overdue tasks without pressure language', () => {
    const now = local(2026, 12, 8, 9, 0);
    expect(getDueState('2026-12-07T14:00', now).label).toBe('Lewat 1 hari');
    expect(getDueState('2026-12-03T14:00', now).label).toBe('Lewat 5 hari');
    expect(getDueState('2026-12-03T14:00', now).level).toBe('overdue');
  });

  it('handles month boundaries', () => {
    const now = local(2026, 12, 31, 20, 0);
    expect(getDueState('2027-01-01T09:00', now).label).toBe('Besok · 09.00');
  });

  it('prioritizes today and overdue tasks only', () => {
    const now = local(2026, 12, 8, 9, 0);
    expect(duePriority('2026-12-08T14:00', now)).toBe(0);
    expect(duePriority('2026-12-01T14:00', now)).toBe(0);
    expect(duePriority('2026-12-10T14:00', now)).toBe(1);
    expect(duePriority(null, now)).toBe(1);
  });
});
