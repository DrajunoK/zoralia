import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { effectOf, FACES, type RollPayload } from '../../lib/dice';
import { errorMessage } from '../../lib/errors';
import { useChild } from '../../state/child';
import { useFamilyCtx, useScratchCards } from '../../state/family';
import { useToast } from '../../state/toast';
import DiceFace from '../../ui/DiceFace';
import { ScratchArt } from '../../ui/GameArt';
import ScratchCover from '../../ui/ScratchCover';
import { Card, Empty, formatDate, Gauge } from '../../ui/kit';
import PageTitle from '../../ui/PageTitle';
import { useScratchState } from './useScratchState';

export default function Scratch() {
  const { family } = useFamilyCtx();
  const { child } = useChild();
  const cards = useScratchCards();
  const state = useScratchState(child?.id);
  const toast = useToast();
  const qc = useQueryClient();
  const [revealed, setRevealed] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ['fam', family.id] });
  // Les compteurs ne sont rafraîchis qu'une fois la case découverte (ou en quittant l'écran) : pas de gain dévoilé à l'avance.
  const play = useMutation({ mutationFn: (cell: number) => api.playScratch(child!.id, cell), onError: (e) => { toast(errorMessage(e), 'error'); refresh(); } });
  useEffect(() => () => { qc.invalidateQueries({ queryKey: ['fam', family.id] }); }, [qc, family.id]);
  if (!child) return null;

  const s = state.data;
  const card = play.data;
  const reveal = () => { setRevealed(true); refresh(); };
  const mine = (cards.data ?? []).filter((c) => c.child_id === child.id && (revealed || c.id !== card?.id));
  const playable = !!s?.eligible || !!card;

  return (
    <>
      <PageTitle icon="🎟️">Jeu à gratter</PageTitle>
      <Card>
        {!playable && <div className="scratch-art"><ScratchArt ready={false} /></div>}
        {playable ? (
          <>
            <p className="scratch-hint" role="status">
              {!card ? 'Choisis une case, une seule !' : !revealed ? 'Gratte ta case avec le doigt.' : card.result_key === 'lose' ? 'Pas de chance cette fois… à la semaine prochaine !' : effectOf(card.result_key, card.result_payload as RollPayload).message}
            </p>
            <div className="scratch-grid">
              {Array.from({ length: 6 }, (_, i) => {
                const chosen = card?.picked === i;
                if (!card) return <button key={i} type="button" className="scratch-cell closed" disabled={play.isPending} aria-label={`Case ${i + 1}`} onClick={() => play.mutate(i)}>{play.isPending && play.variables === i ? '…' : '?'}</button>;
                // le gain de la case choisie est celui réellement versé (il peut différer : coffre famille plein)
                const face = chosen ? effectOf(card.result_key, card.result_payload as RollPayload) : FACES.find((f) => f.key === card.cells[i])!;
                return (
                  <div key={i} className={`scratch-cell ${chosen ? 'chosen' : revealed ? 'other' : 'closed'}`}>
                    {chosen || revealed ? <DiceFace unit={face.unit} amount={face.amount} /> : '?'}
                    {chosen && !revealed && <ScratchCover onDone={reveal} />}
                  </div>
                );
              })}
            </div>
            {card && !revealed && <button type="button" className="btn ghost" onClick={reveal}>Découvrir sans gratter</button>}
          </>
        ) : s?.scratched ? <p className="scratch-hint">Tu as déjà gratté ta carte cette semaine. À la semaine prochaine !</p>
          : s ? (
            <>
              <p className="scratch-hint">Réussis au moins {s.threshold} routines de la semaine pour débloquer ta carte.</p>
              <Gauge value={Math.min(s.progress, s.threshold)} max={s.threshold} label="Routines de la semaine réussies" />
              <p className="muted">{s.progress} / {s.threshold}</p>
            </>
          ) : <p className="muted">Chargement…</p>}
      </Card>
      <Card title="Les 6 gains cachés">
        <p className="muted">Chaque case cache un gain différent : tu as la même chance de tomber sur chacun.</p>
        <div className="faces6">{FACES.map((f) => <div key={f.key}><DiceFace unit={f.unit} amount={f.amount} /><small>{f.short}</small></div>)}</div>
      </Card>
      <Card title="Mes cartes">
        {mine.length === 0 ? <Empty>Pas encore de carte grattée.</Empty> : (
          <ul className="list">{mine.map((c) => { const e = effectOf(c.result_key, c.result_payload as RollPayload); return <li key={c.id}><span>{e.label}<small>{formatDate(c.scratched_at)}</small></span><DiceFace unit={e.unit} amount={e.amount} /></li>; })}</ul>
        )}
      </Card>
    </>
  );
}
