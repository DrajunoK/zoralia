// Dates des missions : décalage et libellé des jours.

/** Date AAAA-MM-JJ décalée de `delta` jours (calcul en UTC, sans effet de fuseau). */
export function shiftDay(date: string, delta: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

/** « Aujourd'hui », « Hier », sinon « lun. 3 nov. ». */
export function dayLabel(date: string, today: string): string {
  if (date === today) return 'Aujourd’hui';
  if (date === shiftDay(today, -1)) return 'Hier';
  return new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}
