import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useFamilyCtx, useScratchCards } from '../../state/family';

export function useScratchState(childId: string | undefined) {
  const { family } = useFamilyCtx();
  const cards = useScratchCards();
  return useQuery({
    queryKey: ['fam', family.id, 'scratch-state', childId, cards.data?.length],
    queryFn: () => api.scratchState(childId!), enabled: !!childId, refetchOnMount: 'always',
  });
}
