// Journal d'activité : pas, pépites et lancers du dé fusionnés dans l'ordre du temps.

import { effectOf, type RollPayload, type Unit } from './dice';
import type { DiceRoll, ScratchCard, StepTransaction, Transaction } from './types';

export const TYPE_LABELS: Record<string, string> = {
  mission_reward: 'Mission', shop_purchase: 'Boutique', family_treasure_contribution: 'Trésor', dice_bonus: 'Dé du destin', dice_steps: 'Dé du destin',
  parent_adjustment_credit: 'Bonus parent', parent_adjustment_debit: 'Retrait parent', refund: 'Remboursement', chest_reward: 'Coffre de la carte',
  mission_steps: 'Mission', parent_adjustment_steps: 'Pas ajoutés', migration: 'Gains passés',
  mission_correction: 'Correction', scratch_steps: 'Jeu à gratter', scratch_bonus: 'Jeu à gratter',
};

export interface ActivityRow { key: string; child_id: string; created_at: string; label: string; detail: string; amount: number; unit: Unit; game: '🎲' | '🎟️' | null }

/** Les gains des jeux sont montrés une seule fois, par le lancer ou la carte (avec leur nom et la face tirée), pas par leurs lignes de pas ou de pépites. */
export function buildActivity(input: { points: Transaction[]; steps: StepTransaction[]; rolls: DiceRoll[]; cards?: ScratchCard[] }): ActivityRow[] {
  const play = (key: string, child_id: string, created_at: string, label: string, game: '🎲' | '🎟️', face: DiceRoll['result_key'], payload: RollPayload): ActivityRow => {
    const e = effectOf(face, payload);
    return { key, child_id, created_at, label, detail: e.label, amount: e.amount, unit: e.unit, game };
  };
  const rows: ActivityRow[] = [
    ...input.points.filter((x) => x.type !== 'dice_bonus' && x.type !== 'scratch_bonus').map((x): ActivityRow => ({ key: `p${x.id}`, child_id: x.child_id, created_at: x.created_at, label: TYPE_LABELS[x.type] ?? x.type, detail: x.description, amount: x.amount, unit: 'pepites', game: null })),
    ...input.steps.filter((x) => x.type !== 'dice_steps' && x.type !== 'scratch_steps').map((x): ActivityRow => ({ key: `s${x.id}`, child_id: x.child_id, created_at: x.created_at, label: TYPE_LABELS[x.type] ?? x.type, detail: x.description, amount: x.amount, unit: 'steps', game: null })),
    ...input.rolls.map((r) => play(`d${r.id}`, r.child_id, r.rolled_at, 'Dé du destin', '🎲', r.result_key, r.result_payload)),
    ...(input.cards ?? []).map((r) => play(`g${r.id}`, r.child_id, r.scratched_at, 'Jeu à gratter', '🎟️', r.result_key, r.result_payload)),
  ];
  return rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
}
