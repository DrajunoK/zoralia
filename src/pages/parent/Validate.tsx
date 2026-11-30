import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../lib/api';
import { groupByPeriod, heroRows, surpriseRows, tally, type BoardRow } from '../../lib/board';
import { errorMessage } from '../../lib/errors';
import { dayLabel, shiftDay } from '../../lib/pending';
import { candidateWeeks, localHour, weeklyOpen } from '../../lib/week';
import { useBoard } from '../../state/child';
import { useAction, useChildren, useFamilyCtx, useMissions, useOccurrences } from '../../state/family';
import { useToast } from '../../state/toast';
import DayPicker from '../../ui/DayPicker';
import { Avatar, Banner, Card, Empty, Steps } from '../../ui/kit';

type Status = 'approved' | 'rejected' | null;

const Check = () => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Cross = () => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>;

/** Une mission et ses deux boutons. Retoucher le bouton déjà choisi efface la note. */
function ReviewRow({ row, childId, day, locked }: { row: BoardRow; childId: string; day: string; locked?: boolean }) {
  const { family } = useFamilyCtx();
  const toast = useToast();
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: (status: Status) => api.reviewMission(row.mission.id, childId, day, status),
    onError: (e) => toast(errorMessage(e), 'error'),
    onSettled: () => qc.invalidateQueries({ queryKey: ['fam', family.id] }),
  });
  const mark = save.isPending ? save.variables : row.mark;
  const m = row.mission;
  const button = (value: 'approved' | 'rejected', label: string, icon: React.ReactNode) => (
    <button type="button" className={`vote ${value} ${mark === value ? 'on' : ''}`} aria-pressed={mark === value} aria-label={`${label} : ${m.title}`} title={label}
      disabled={locked || save.isPending} onClick={() => save.mutate(mark === value ? null : value)}>{icon}</button>
  );
  return (
    <li className="review">
      <span className="m-ic small" aria-hidden="true">{m.icon}</span>
      <span className="review-main"><b>{m.title}</b><small><Steps n={m.points} />{mark === 'claimed' && ' demandée par l’enfant'}</small></span>
      <span className="votes">{button('approved', 'Réussie', <Check />)}{button('rejected', 'Pas réussie', <Cross />)}</span>
    </li>
  );
}

export default function Validate() {
  const { family, today } = useFamilyCtx();
  const children = useChildren();
  const missions = useMissions();
  const occurrences = useOccurrences();
  const [pickedChild, setChild] = useState<string | null>(null);
  const [pickedDay, setDay] = useState<string | null>(null);
  const kids = (children.data ?? []).filter((c) => c.is_active);
  const child = kids.find((c) => c.id === pickedChild) ?? kids[0];
  const day = pickedDay ?? today;
  const board = useBoard(child?.id);
  const many = useAction(async (list: { mission: string }[]) => { for (const x of list) await api.reviewMission(x.mission, child!.id, day, 'approved'); return list.length; },
    (n) => `${n} mission${n > 1 ? 's' : ''} réussie${n > 1 ? 's' : ''} ✅`);

  if (!children.isLoading && !child) return <Empty>Ajoute un enfant pour commencer.</Empty>;
  if (!child) return null;

  const rows = board.day(day);
  const n = tally(rows);
  const groups = [
    ...groupByPeriod(rows).map((g) => ({ key: g.period.key, icon: g.period.icon, label: g.period.label, color: g.period.color, rows: g.rows })),
    { key: 'heroic', icon: '🦸', label: 'Défis héroïques', color: '#f26d3d', rows: heroRows(rows) },
    { key: 'surprise', icon: '🌟', label: 'Surprises', color: '#8b5cf6', rows: surpriseRows(rows) },
  ].filter((g) => g.rows.length > 0);

  const hour = localHour(family.timezone);
  const [prev, current] = candidateWeeks(today);
  const weeks = [prev, current].map((end) => ({ end, rows: board.week(end) }))
    .filter((w) => w.rows.some((r) => weeklyOpen(w.end, today, hour, r.mark !== null)));
  const upcoming = !weeks.some((w) => w.end === current) && board.week(current).length > 0;
  // demandes envoyées par l'enfant avant ce changement, trop anciennes pour le choix du jour
  const old = (occurrences.data ?? []).filter((o) => o.child_id === child.id && o.status === 'claimed' && o.due_date < shiftDay(today, -6));

  return (
    <>
      <h1>✅ Noter les missions</h1>
      <div className="kidpick" role="group" aria-label="Enfant">
        {kids.map((c) => (
          <button key={c.id} type="button" className={c.id === child.id ? 'on' : ''} aria-pressed={c.id === child.id} onClick={() => setChild(c.id)}>
            <Avatar avatar={c.avatar_key} color={c.color_key} size={36} />{c.display_name}
          </button>
        ))}
      </div>

      {weeks.map(({ end, rows: w }) => (
        <Card key={`${child.id}${end}`} className="weekly" title="📅 Routines de la semaine" action={<span className="link">{end === current ? 'cette semaine' : 'semaine dernière'}</span>}>
          <ul className="list">
            {w.map((r) => <ReviewRow key={r.mission.id} row={r} childId={child.id} day={end} locked={!weeklyOpen(end, today, hour, r.mark !== null)} />)}
          </ul>
        </Card>
      ))}

      <DayPicker today={today} value={day} onChange={(d) => setDay(d === today ? null : d)} />
      <p className="tally" role="status"><span className="mark ok">✅ {n.ok}</span><span className="mark ko">❌ {n.ko}</span><span className="mark open">{n.open} à noter</span></p>
      <Card>
        {groups.length === 0 && <Empty>Aucune mission ce jour-là.</Empty>}
        {groups.map((g) => {
          const open = g.rows.filter((r) => r.mark === null || r.mark === 'claimed');
          return (
            <section key={`${child.id}${day}${g.key}`} className="period" style={{ ['--c' as string]: g.color } as React.CSSProperties}>
              <Banner icon={g.icon} label={g.label} count={g.rows.length} color={g.color} />
              {open.length > 1 && (
                <button type="button" className="btn ghost all-ok" disabled={many.pending}
                  onClick={() => window.confirm(`Marquer réussies les ${open.length} missions restantes (${g.label}) de ${child.display_name} ?`) && many.run(open.map((r) => ({ mission: r.mission.id })))}>
                  Tout réussi ({open.length})
                </button>
              )}
              <ul className="list">{g.rows.map((r) => <ReviewRow key={`${child.id}${day}${r.mission.id}`} row={r} childId={child.id} day={day} />)}</ul>
            </section>
          );
        })}
        <small className="muted">Les pas sont ajoutés dès que tu notes « réussie ». Une erreur ? Touche l’autre bouton, ou le même pour effacer (possible 7 jours).</small>
      </Card>
      {upcoming && <p className="muted center">📅 Les routines de la semaine se notent à partir de vendredi 17 h (jusqu’à lundi soir).</p>}

      {old.length > 0 && (
        <Card title={`Anciennes demandes (${old.length})`}>
          <ul className="list">
            {old.map((o) => {
              const m = missions.data?.find((x) => x.id === o.mission_id);
              return m ? <ReviewRow key={o.id} row={{ mission: { ...m, title: `${m.title} — ${dayLabel(o.due_date, today)}` }, mark: 'claimed' }} childId={child.id} day={o.due_date} /> : null;
            })}
          </ul>
        </Card>
      )}
    </>
  );
}
