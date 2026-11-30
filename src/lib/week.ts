// La semaine des routines : lundi → dimanche. Miroir d'affichage de `zoralia_private.week_end` et `weekly_open`.
import { shiftDay } from './pending';
import { isoWeekday, localDate } from './game';

/** Heure à partir de laquelle les parents notent la semaine, le vendredi. */
export const WEEKLY_FROM_HOUR = 17;

/** Dimanche qui termine la semaine du jour donné. */
export function weekEnd(day: string): string {
  return shiftDay(day, 7 - isoWeekday(day));
}

export function localHour(timezone: string, now: Date = new Date()): number {
  return Number(new Intl.DateTimeFormat('en-GB', { timeZone: timezone, hour: '2-digit', hourCycle: 'h23' }).format(now));
}

/** Première note : du vendredi 17 h au lundi soir. Correction d'une note : jusqu'à 7 jours après le dimanche. */
export function weeklyOpen(end: string, today: string, hour: number, noted: boolean): boolean {
  const friday = shiftDay(end, -2);
  if (noted) return today >= friday && today <= shiftDay(end, 7);
  return (today > friday || (today === friday && hour >= WEEKLY_FROM_HOUR)) && today <= shiftDay(end, 1);
}

/** Les semaines qui peuvent concerner le parent aujourd'hui : la précédente puis la semaine en cours. */
export function candidateWeeks(today: string = localDate('Europe/Paris')): [string, string] {
  const end = weekEnd(today);
  return [shiftDay(end, -7), end];
}
