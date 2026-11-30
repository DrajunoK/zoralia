import { useBoard, useChild } from '../../state/child';
import { useFamilyCtx } from '../../state/family';
import { ScratchArt } from '../../ui/GameArt';
import { Gauge } from '../../ui/kit';
import PlayTile from '../../ui/PlayTile';
import { useScratchState } from './useScratchState';

/** Tuile du jeu à gratter : carte prête, déjà grattée, ou progression vers les 2 routines de la semaine. */
export default function ScratchTile() {
  const { child } = useChild();
  const { today } = useFamilyCtx();
  const board = useBoard(child?.id);
  const s = useScratchState(child?.id).data;
  if (!child || !s) return null;
  // sans routine de la semaine et sans carte à gratter, rien à montrer
  if (!s.eligible && board.week(s.week_end).length === 0 && board.week(today).length === 0) return null;
  return (
    <PlayTile to="gratter" n={1} accent="#7c5cf0" colors={['#7fa6ff', '#b79bff']} title="Jeu à gratter" art={<ScratchArt ready={s.eligible} />} state={s.eligible ? 'ready' : s.scratched ? 'rest' : undefined} cta="Gratter !">
      {s.eligible ? <small>Ta carte est prête !</small>
        : s.scratched ? <small>Déjà grattée. À la semaine prochaine !</small>
        : (
          <>
            <small>{s.progress} / {s.threshold} routines de la semaine réussies</small>
            <Gauge value={Math.min(s.progress, s.threshold)} max={s.threshold} label="Routines de la semaine réussies" />
          </>
        )}
    </PlayTile>
  );
}
