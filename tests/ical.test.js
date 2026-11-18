import { describe, it, expect } from 'vitest';
import { parseIcal } from '../src/ical.js';

describe('ical parser', () => {
  it('parses events', () => {
    const text = `BEGIN:VCALENDAR
BEGIN:VEVENT
UID:123
SUMMARY:Rapat
DTSTART:20250102T100000Z
END:VEVENT
END:VCALENDAR`;
    const evs = parseIcal(text);
    expect(evs.length).toBe(1);
    expect(evs[0].uid).toBe('123');
    expect(evs[0].summary).toBe('Rapat');
    expect(evs[0].start).toContain('2025-01-02');
  });
});