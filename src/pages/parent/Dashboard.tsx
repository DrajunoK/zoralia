import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { MAP_CELLS, mapCell, nextChest } from '../../lib/game';
import { useAction, useChildren, useDiceRolls, useRedemptions, useRewards, useScratchCards, useStepTransactions, useTransactions, useTreasure, useWallets } from '../../state/family';
import { Avatar, Card, Coins, Empty, formatDate, Footprint, Gauge, Nugget, Steps } from '../../ui/kit';
import { buildActivity } from '../../lib/activity';
import { Amount } from './Journal';

export default function Dashboard() {
  const children = useChildren();
  const wallets = useWallets();
  const redemptions = useRedemptions();
  const rewards = useRewards();
  const treasure = useTreasure();
  const tx = useTransactions();
  const rolls = useDiceRolls();

  const approveR = useAction(api.approveReward, 'Récompense accordée 🎁');
  const rejectR = useAction(api.rejectReward, 'Demande refusée');
  const adjust = useAction(api.adjustPoints, 'Pépites ajustées');
  const adjustSteps = useAction(api.adjustSteps, 'Pas ajoutés');
  const [adj, setAdj] = useState<{ child: string; kind: 'steps' | 'points'; amount: string; reason: string } | null>(null);

  const kids = (children.data ?? []).filter((c) => c.is_active);
  const kid = (id: string) => children.data?.find((c) => c.id === id);
  const pendingR = (redemptions.data ?? []).filter((r) => r.status === 'requested');
  const t = treasure.data;
  const steps = useStepTransactions();
  const cards = useScratchCards();
  const activity = buildActivity({ points: tx.data ?? [], steps: steps.data ?? [], rolls: rolls.data ?? [], cards: cards.data ?? [] });

  return (
    <>
      {pendingR.length > 0 && (
        <Card title={`🎁 Demandes de la boutique (${pendingR.length})`}>
          <ul className="list">
            {pendingR.map((r) => {
              const rw = rewards.data?.find((x) => x.id === r.reward_id);
              return (
                <li key={r.id} className="validate">
                  <div><strong>{kid(r.child_id)?.display_name}</strong> demande « {rw?.title} » <Coins n={r.cost_snapshot} /><small>{formatDate(r.requested_at)}</small></div>
                  <div className="row">
                    <button className="btn" disabled={approveR.pending} onClick={() => approveR.run(r.id)}>Accorder</button>
                    <button className="btn ghost" disabled={rejectR.pending} onClick={() => rejectR.run(r.id)}>Refuser</button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <Card title="Les enfants" action={<Link to="enfants" className="link">Gérer</Link>}>
        {kids.length === 0 && <Empty>Ajoute un premier enfant pour commencer.</Empty>}
        <div className="kids">
          {kids.map((c) => {
            const w = wallets.data?.find((x) => x.child_id === c.id);
            return (
              <article key={c.id} className="kid-card">
                <div className="row"><Avatar avatar={c.avatar_key} color={c.color_key} /><strong>{c.display_name}</strong><span className="counters"><Steps n={w?.steps ?? 0} /><Coins n={w?.balance ?? 0} /></span></div>
                <Gauge value={mapCell(w?.steps ?? 0)} max={MAP_CELLS} label="Carte" />
                <small className="muted">Case {mapCell(w?.steps ?? 0)} / {MAP_CELLS} · {w?.steps ?? 0} pas{nextChest(w?.steps ?? 0) ? ` · coffre dans ${nextChest(w?.steps ?? 0)!.missing} pas` : ''}</small>
                <div className="row">
                  <button className="btn ghost" onClick={() => setAdj({ child: c.id, kind: 'steps', amount: '', reason: '' })}>± Pas / pépites</button>
                </div>
              </article>
            );
          })}
        </div>
        {adj && (
          <form className="adjust" onSubmit={async (e) => {
            e.preventDefault();
            const n = Number(adj.amount);
            if (!n) return;
            const who = kid(adj.child)?.display_name;
            const unit = adj.kind === 'steps' ? 'pas' : 'pépites';
            if (!window.confirm(`${n > 0 ? 'Ajouter' : 'Retirer'} ${Math.abs(n)} ${unit} à ${who} ?`)) return;
            if (adj.kind === 'steps') await adjustSteps.run(adj.child, n, adj.reason);
            else await adjust.run(adj.child, n, adj.reason);
            setAdj(null);
          }}>
            <strong>Ajuster pour {kid(adj.child)?.display_name}</strong>
            <div className="seg" role="tablist">
              <button type="button" role="tab" aria-selected={adj.kind === 'steps'} className={adj.kind === 'steps' ? 'on' : ''} onClick={() => setAdj({ ...adj, kind: 'steps' })}><Footprint /> Pas</button>
              <button type="button" role="tab" aria-selected={adj.kind === 'points'} className={adj.kind === 'points' ? 'on' : ''} onClick={() => setAdj({ ...adj, kind: 'points' })}><Nugget /> Pépites</button>
            </div>
            <div className="row">
              <input type="number" aria-label="Montant" min={adj.kind === 'steps' ? 1 : undefined} placeholder={adj.kind === 'steps' ? '+3' : '+3 ou -2'} value={adj.amount} onChange={(e) => setAdj({ ...adj, amount: e.target.value })} />
              <input aria-label="Raison" placeholder="Raison" value={adj.reason} onChange={(e) => setAdj({ ...adj, reason: e.target.value })} />
              <button className="btn" disabled={adjust.pending || adjustSteps.pending}>Valider</button>
              <button type="button" className="btn ghost" onClick={() => setAdj(null)}>Annuler</button>
            </div>
            <small className="muted">Les pas font avancer la carte (pour retirer ceux d’une mission, corrige sa note) ; les pépites se dépensent.</small>
          </form>
        )}
      </Card>

      {t && t.status !== 'archived' && (
        <Card title={<><Nugget /> Trésor commun</>} action={<Link to="tresor" className="link">Gérer</Link>}>
          <p>{t.title} · {t.current_points} / {t.target_points}</p>
          <Gauge value={t.current_points} max={t.target_points} label="Trésor" />
        </Card>
      )}

      <Card title="Activité récente" action={<Link to="journal" className="link">Tout voir</Link>}>
        {activity.length === 0 ? <Empty>Aucune activité.</Empty> : (
          <ul className="list">
            {activity.slice(0, 5).map((x) => (
              <li key={x.key}><span>{kid(x.child_id)?.display_name} · {x.game && <span aria-hidden>{x.game} </span>}{x.label}{x.detail ? ` — ${x.detail}` : ''}</span>
                <Amount unit={x.unit} amount={x.amount} /></li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
