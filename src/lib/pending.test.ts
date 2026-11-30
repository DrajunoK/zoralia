import { describe, expect, it } from 'vitest';
import { dayLabel, shiftDay } from './pending';

describe('dates des missions', () => {
  it('décale les jours à travers les fins de mois et d’année', () => {
    expect(shiftDay('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftDay('2026-01-01', -1)).toBe('2025-12-31');
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('nomme aujourd’hui, hier puis la date', () => {
    expect(dayLabel('2026-11-23', '2026-11-23')).toBe('Aujourd’hui');
    expect(dayLabel('2026-11-22', '2026-11-23')).toBe('Hier');
    expect(dayLabel('2026-11-20', '2026-11-23')).toMatch(/20/);
  });
});
