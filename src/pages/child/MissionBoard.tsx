import { groupByPeriod, heroRows, surpriseRows, tally, type BoardRow, type Mark } from '../../lib/board';
import { useBoard } from '../../state/child';
import { useFamilyCtx } from '../../state/family';
import { Banner, Card, Empty, Footprint, Gauge } from '../../ui/kit';

/** La note vue par l'enfant : en lecture seule, ce sont les parents qui notent. */
export function MarkBadge({ mark, past }: { mark: Mark; past?: boolean }) {
  if (mark === 'approved') return <span className="mark ok">✅ Réussie</span>;
  if (mark === 'rejected') return <span className="mark ko">❌ Pas réussie</span>;
  return <span className="mark open">{past ? 'Pas notée' : 'Pas encore notée'}</span>;
}

export function MissionRows({ rows, past }: { rows: BoardRow[]; past?: boolean }) {
  return (
    <ul className="list missions">
      {rows.map(({ mission: m, mark }) => (
        <li key={m.id} className={`mission ${mark ?? 'open'}`}>
          <span className="m-ic" aria-hidden="true">{m.icon}</span>
          <div className="mission-main"><b>{m.title}</b>{m.description && <small>{m.description}</small>}<span className="reward-chip"><Footprint />+{m.points}</span></div>
          <MarkBadge mark={mark} past={past} />
        </li>
      ))}
    </ul>
  );
}

/** Toutes les missions d'un jour : routines par moment, défis héroïques, surprises. */
export default function MissionBoard({ childId, day }: { childId: string; day: string }) {
  const { today } = useFamilyCtx();
  const rows = useBoard(childId).day(day);
  const past = day < today;
  const groups = groupByPeriod(rows);
  const routines = tally(groups.flatMap((g) => g.rows));
  const heroes = heroRows(rows);
  const surprises = surpriseRows(rows);

  return (
    <>
      <Card title="Mes routines du jour" action={routines.total > 0 && <span className="link">{routines.ok} / {routines.total}</span>}>
        {routines.total === 0 ? <Empty>Pas de routine ce jour-là.</Empty> : (
          <>
            <Gauge value={routines.ok} max={routines.total} label="Routines réussies" />
            {routines.ok === routines.total && <p className="cheer">Toutes tes routines sont réussies, bravo ! 🎉</p>}
            {groups.map((g) => (
              <section key={g.period.key} className="period" style={{ ['--c' as string]: g.period.color } as React.CSSProperties}>
                <Banner icon={g.period.icon} label={g.period.label} count={g.rows.length} hint={`${tally(g.rows).ok} réussie${tally(g.rows).ok > 1 ? 's' : ''}`} color={g.period.color} />
                <MissionRows rows={g.rows} past={past} />
              </section>
            ))}
          </>
        )}
      </Card>

      {heroes.length > 0 && (
        <section className="heroes" aria-label="Défis héroïques">
          <header>
            <h2>🦸 Défis héroïques</h2>
            <p>Les grands efforts rapportent plus de pas !</p>
            <span className="hero-count">{tally(heroes).ok} / {heroes.length} réussis</span>
          </header>
          <div className="hero-grid">
            {heroes.map(({ mission: m, mark }) => (
              <article key={m.id} className={`hero-tile ${mark ?? 'open'}`}>
                <span className="hero-pts"><Footprint />+{m.points}</span>
                <span className="hero-ic" aria-hidden="true">{m.icon}</span>
                <b>{m.title}</b>
                <MarkBadge mark={mark} past={past} />
              </article>
            ))}
          </div>
        </section>
      )}

      {surprises.length > 0 && <Card title="🌟 Surprises"><MissionRows rows={surprises} past={past} /></Card>}
    </>
  );
}
