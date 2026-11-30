import { useParams } from 'react-router-dom';
import { dayRows, weekRows } from '../lib/board';
import { chestsReached, mapCell, nextCellAt, nextChest, territoryIndex } from '../lib/game';
import { useChildren, useMissionChildren, useMissions, useOccurrences, useWallets } from './family';

/** Missions et notes d'un enfant : un jour donné, ou la semaine qui finit tel dimanche. */
export function useBoard(childId: string | undefined) {
  const missions = useMissions();
  const assignments = useMissionChildren();
  const occurrences = useOccurrences();
  const args = [missions.data ?? [], assignments.data ?? [], occurrences.data ?? [], childId ?? ''] as const;
  return {
    day: (date: string) => (childId ? dayRows(...args, date) : []),
    week: (end: string) => (childId ? weekRows(...args, end) : []),
    loading: missions.isLoading || assignments.isLoading || occurrences.isLoading,
  };
}

/** Tout ce qu'un écran enfant doit savoir de l'enfant courant. */
export function useChild() {
  const { childId } = useParams();
  const children = useChildren();
  const wallets = useWallets();
  const missions = useMissions();

  const child = children.data?.find((c) => c.id === childId);
  const wallet = wallets.data?.find((w) => w.child_id === childId);
  const balance = wallet?.balance ?? 0;
  const steps = wallet?.steps ?? 0;

  return {
    child, balance, steps,
    cell: mapCell(steps), nextAt: nextCellAt(steps), territory: territoryIndex(steps),
    chest: nextChest(steps), chestsOpened: chestsReached(steps),
    loading: children.isLoading || wallets.isLoading || missions.isLoading,
  };
}
