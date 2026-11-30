// Le tableau des missions d'un enfant (un jour ou une semaine) avec la note posée par le parent.
import { isMissionAvailable } from './game';
import type { Mission, MissionChild, Occurrence, Period } from './types';

export const PERIODS: { key: Period; icon: string; label: string; color: string }[] = [
  { key: 'morning', icon: '🌅', label: 'Matin', color: '#e07b00' },
  { key: 'day', icon: '☀️', label: 'Journée', color: '#0e8f7e' },
  { key: 'evening', icon: '🌙', label: 'Soir', color: '#6a55c9' },
];

/** Réussie, pas réussie, ancienne demande de l'enfant à trancher, ou pas encore notée. */
export type Mark = 'approved' | 'rejected' | 'claimed' | null;
export interface BoardRow { mission: Mission; mark: Mark }

const byOrder = (a: Mission, b: Mission) => a.sort_order - b.sort_order;

function context(missions: Mission[], assignments: MissionChild[], occurrences: Occurrence[], childId: string) {
  const mine = occurrences.filter((o) => o.child_id === childId);
  const available = (m: Mission, day: string) =>
    isMissionAvailable(m, assignments.filter((a) => a.mission_id === m.id).map((a) => a.child_id), childId, day, mine);
  return { mine, available, sorted: [...missions].sort(byOrder) };
}

/** Missions d'un jour. Une note déjà posée reste visible même si la mission a changé depuis (désactivée, devenue hebdomadaire…). */
export function dayRows(missions: Mission[], assignments: MissionChild[], occurrences: Occurrence[], childId: string, day: string): BoardRow[] {
  const { mine, available, sorted } = context(missions, assignments, occurrences, childId);
  return sorted.flatMap((mission): BoardRow[] => {
    const occ = mine.find((o) => o.mission_id === mission.id && o.due_date === day && !o.weekly);
    if (occ) return [{ mission, mark: occ.status }];
    return mission.category !== 'weekly' && available(mission, day) ? [{ mission, mark: null }] : [];
  });
}

/** Routines de la semaine qui finit le dimanche `end`. */
export function weekRows(missions: Mission[], assignments: MissionChild[], occurrences: Occurrence[], childId: string, end: string): BoardRow[] {
  const { mine, available, sorted } = context(missions, assignments, occurrences, childId);
  return sorted.filter((m) => m.category === 'weekly').flatMap((mission): BoardRow[] => {
    const occ = mine.find((o) => o.mission_id === mission.id && o.due_date === end && o.weekly);
    if (occ) return [{ mission, mark: occ.status }];
    return available(mission, end) ? [{ mission, mark: null }] : [];
  });
}

/** Les routines d'un jour rangées par moment (sans moment précisé : Journée) ; les moments vides sont omis. */
export function groupByPeriod(rows: BoardRow[]) {
  const daily = rows.filter((r) => r.mission.category === 'daily');
  return PERIODS.map((p) => ({ period: p, rows: daily.filter((r) => (r.mission.period ?? 'day') === p.key) })).filter((g) => g.rows.length > 0);
}

/** Défis héroïques (et anciennes notes d'une mission devenue hebdomadaire). */
export const heroRows = (rows: BoardRow[]) => rows.filter((r) => r.mission.category === 'heroic' || r.mission.category === 'weekly');
export const surpriseRows = (rows: BoardRow[]) => rows.filter((r) => r.mission.category === 'surprise');

export function tally(rows: BoardRow[]) {
  const ok = rows.filter((r) => r.mark === 'approved').length;
  const ko = rows.filter((r) => r.mark === 'rejected').length;
  return { ok, ko, open: rows.length - ok - ko, total: rows.length };
}
