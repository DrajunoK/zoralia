import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useChild } from '../../state/child';
import { useDiceRolls, useFamilyCtx } from '../../state/family';
import { DiceArt } from '../../ui/GameArt';
import { Gauge } from '../../ui/kit';
import PlayTile from '../../ui/PlayTile';

/** Tuile du dé : prêt, déjà lancé, ou progression vers le déblocage. */
export default function DiceTile() {
  const { settings } = useFamilyCtx();
  const { child } = useChild();
  const rolls = useDiceRolls();
  const state = useQuery({
    queryKey: ['fam', 'dice-state', child?.id, rolls.data?.length],
    queryFn: () => api.diceState(child!.id),
    enabled: !!child && settings.dice_enabled,
    refetchOnMount: 'always',
  });
  const s = state.data;
  if (!child || !settings.dice_enabled || !s) return null;
  const ready = !s.rolled && s.eligible;
  return (
    <PlayTile to="de" n={0} accent="#ff5f8f" colors={['#ff7fae', '#ffb48f']} title="Dé du destin" art={<DiceArt ready={ready} />} state={ready ? 'ready' : s.rolled ? 'rest' : undefined} cta="Lancer !">
      {ready ? <small>Ton dé du jour est prêt !</small>
        : s.rolled ? <small>Déjà lancé. Reviens demain !</small>
        : (
          <>
            <small>{s.progress} / {s.threshold} missions réussies aujourd’hui</small>
            <Gauge value={Math.min(s.progress, s.threshold)} max={s.threshold} label="Missions réussies aujourd’hui" />
          </>
        )}
    </PlayTile>
  );
}
