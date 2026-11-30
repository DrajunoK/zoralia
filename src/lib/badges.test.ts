import { describe, expect, it } from 'vitest';
import { badgeStatuses, nextBadge } from './badges';

const badge = (id: string, steps: number) => ({ id, slug: id, name: id, description: '', icon_key: 'star', threshold: { steps } });
const list = [badge('a', 10), badge('b', 75), badge('c', 175)];

describe('badges', () => {
  it('gagne un badge par le seuil ou parce qu’il est déjà enregistré', () => {
    const s = badgeStatuses(list, [{ child_id: 'k', badge_id: 'c', earned_at: '' }], 'k', 20);
    expect(s.map((x) => x.got)).toEqual([true, false, true]);
    expect(nextBadge(s)?.badge.id).toBe('b');
  });
  it('suit les seuils du foyer', () => {
    expect(badgeStatuses(list, [], 'k', 20, { b: 15 })[1]).toMatchObject({ at: 15, got: true });
  });
  it('n’a plus de suivant quand tout est gagné', () => {
    expect(nextBadge(badgeStatuses(list, [], 'k', 500))).toBeNull();
  });
});
