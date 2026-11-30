import { tally } from '../../lib/board';
import { dayLabel, shiftDay } from '../../lib/pending';
import { candidateWeeks } from '../../lib/week';
import { isoWeekday } from '../../lib/game';
import { useBoard } from '../../state/child';
import { useFamilyCtx } from '../../state/family';
import { Card } from '../../ui/kit';
import { MissionRows } from './MissionBoard';

/** « Mes routines de la semaine » : la semaine en cours, précédée de la semaine passée tant qu'elle a des notes (ou le lundi). */
export default function WeeklyBlock({ childId }: { childId: string }) {
  const { today } = useFamilyCtx();
  const board = useBoard(childId);
  const [prev, current] = candidateWeeks(today);
  const weeks = [current, prev].map((end) => ({ end, rows: board.week(end) }))
    .filter((w) => w.rows.length > 0 && (w.end === current || isoWeekday(today) === 1 || w.rows.some((r) => r.mark)));
  if (weeks.length === 0) return null;

  return (
    <Card title="📅 Mes routines de la semaine" className="weekly">
      <p className="muted">Tes parents les notent à partir de vendredi soir. Réussis-en 2 pour gratter une carte !</p>
      {weeks.map(({ end, rows }) => (
        <section key={end}>
          <h3 className="week-head"><span>{end === current ? 'Cette semaine' : 'Semaine dernière'} <small>jusqu’au {dayLabel(end, shiftDay(end, 30)).toLowerCase()}</small></span><b>{tally(rows).ok} / {rows.length}</b></h3>
          <MissionRows rows={rows} past={end !== current} />
        </section>
      ))}
    </Card>
  );
}
