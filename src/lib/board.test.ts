import { describe, expect, it } from 'vitest';
import { dayRows, groupByPeriod, heroRows, tally, weekRows } from './board';
import type { Mission, Occurrence } from './types';

const m = (id: string, category: Mission['category'], sort_order: number, period: Mission['period'] = null, extra: Partial<Mission> = {}): Mission => ({
  id, family_id: 'f', title: id, description: '', category, points: 1, icon: '⭐', period, sort_order,
  recurrence: { type: 'daily' }, starts_at: null, ends_at: null, requires_approval: true, is_active: true, ...extra,
});
const occ = (mission_id: string, due_date: string, status: Occurrence['status'], weekly = false): Occurrence =>
  ({ id: `${mission_id}${due_date}`, mission_id, child_id: 'c', due_date, status, weekly, claimed_at: '', review_note: null });

const missions = [m('soir', 'daily', 3, 'evening'), m('matin', 'daily', 1, 'morning'), m('libre', 'daily', 2), m('hero', 'heroic', 4), m('ecole', 'weekly', 5, null, { starts_at: '2026-11-30' })];

describe('tableau des missions', () => {
  it('range les routines par moment, sans moment = Journée, et laisse les hebdomadaires de côté', () => {
    const rows = dayRows(missions, [], [], 'c', '2026-12-01');
    expect(rows.map((r) => r.mission.id)).toEqual(['matin', 'libre', 'soir', 'hero']);
    expect(groupByPeriod(rows).map((g) => [g.period.label, g.rows.map((r) => r.mission.id)])).toEqual([['Matin', ['matin']], ['Journée', ['libre']], ['Soir', ['soir']]]);
  });
  it('montre la note du jour demandé seulement', () => {
    const occs = [occ('matin', '2026-12-01', 'approved'), occ('soir', '2026-12-01', 'rejected'), occ('libre', '2026-11-30', 'approved')];
    expect(tally(dayRows(missions, [], occs, 'c', '2026-12-01'))).toEqual({ ok: 1, ko: 1, open: 2, total: 4 });
  });
  it('garde l’historique quotidien d’une mission devenue hebdomadaire', () => {
    const rows = dayRows(missions, [], [occ('ecole', '2026-11-26', 'approved')], 'c', '2026-11-26');
    expect(heroRows(rows).map((r) => r.mission.id)).toEqual(['hero', 'ecole']);
  });
  it('lit les notes de la semaine, à partir de sa mise en route', () => {
    expect(weekRows(missions, [], [], 'c', '2026-11-29')).toEqual([]);
    expect(weekRows(missions, [], [occ('ecole', '2026-12-06', 'approved', true)], 'c', '2026-12-06')[0].mark).toBe('approved');
    expect(weekRows(missions, [], [occ('ecole', '2026-12-06', 'approved')], 'c', '2026-12-06')[0].mark).toBeNull();
  });
  it('respecte les missions réservées à un autre enfant', () => {
    expect(dayRows(missions, [{ mission_id: 'matin', child_id: 'autre' }], [], 'c', '2026-12-01').some((r) => r.mission.id === 'matin')).toBe(false);
  });
});
