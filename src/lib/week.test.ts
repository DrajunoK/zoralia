import { describe, expect, it } from 'vitest';
import { candidateWeeks, localHour, weekEnd, weeklyOpen } from './week';

describe('semaine des routines', () => {
  it('finit toujours le dimanche', () => {
    expect(weekEnd('2026-11-30')).toBe('2026-12-06');
    expect(weekEnd('2026-12-06')).toBe('2026-12-06');
    expect(candidateWeeks('2026-12-07')).toEqual(['2026-12-06', '2026-12-13']);
  });
  it('s’ouvre vendredi à 17 h et se rattrape le lundi', () => {
    const end = '2026-12-06';
    expect(weeklyOpen(end, '2026-12-04', 16, false)).toBe(false);
    expect(weeklyOpen(end, '2026-12-04', 17, false)).toBe(true);
    expect(weeklyOpen(end, '2026-12-07', 23, false)).toBe(true);
    expect(weeklyOpen(end, '2026-12-08', 0, false)).toBe(false);
  });
  it('laisse corriger une note pendant 7 jours', () => {
    expect(weeklyOpen('2026-12-06', '2026-12-13', 12, true)).toBe(true);
    expect(weeklyOpen('2026-12-06', '2026-12-14', 12, true)).toBe(false);
  });
  it('lit l’heure du foyer', () => {
    expect(localHour('Europe/Paris', new Date('2026-12-04T16:30:00Z'))).toBe(17);
  });
});
