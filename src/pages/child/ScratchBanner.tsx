import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useBoard, useChild } from '../../state/child';
import { useFamilyCtx, useScratchCards } from '../../state/family';
import { Gauge } from '../../ui/kit';

export function useScratchState(childId: string | undefined) {
  const { family } = useFamilyCtx();
  const cards = useScratchCards();
  return useQuery({
    queryKey: ['fam', family.id, 'scratch-state', childId, cards.data?.length],
    queryFn: () => api.scratchState(childId!), enabled: !!childId, refetchOnMount: 'always',
  });
}

/** Bannière de l'accueil : carte prête (qui brille) ou progression vers les 2 routines de la semaine. */
export default function ScratchBanner() {
  const { child } = useChild();
  const { today } = useFamilyCtx();
  const board = useBoard(child?.id);
  const s = useScratchState(child?.id).data;
  if (!child || !s) return null;
  // sans routine de la semaine et sans carte à gratter, rien à montrer
  if (!s.eligible && board.week(s.week_end).length === 0 && board.week(today).length === 0) return null;
  return (
    <Link to="gratter" className={`dice-banner scratch ${s.eligible ? 'ready' : s.scratched ? 'done' : ''}`}>
      <span className="db-die" aria-hidden>🎟️</span>
      <div>
        <strong>{s.eligible ? 'Ta carte à gratter est prête !' : 'Jeu à gratter'}</strong>
        {s.eligible ? <small>Choisis une case et gratte-la</small>
          : s.scratched ? <small>Carte de la semaine déjà grattée. À la semaine prochaine !</small>
          : <><small>{s.progress} / {s.threshold} routines de la semaine réussies</small><Gauge value={Math.min(s.progress, s.threshold)} max={s.threshold} label="Routines de la semaine réussies" /></>}
      </div>
      {s.eligible && <span className="db-go">Gratter !</span>}
    </Link>
  );
}
