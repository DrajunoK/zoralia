import type { Badge, ChildBadge } from './types';

export interface BadgeStatus { badge: Badge; at: number; got: boolean }

/** Où en est un enfant sur chaque badge : gagné (enregistré, ou seuil atteint) et seuil en pas (réglable par foyer). */
export function badgeStatuses(badges: Badge[], earned: ChildBadge[], childId: string, steps: number, overrides: Record<string, number> = {}): BadgeStatus[] {
  return badges.map((badge) => {
    const at = overrides[badge.slug] ?? badge.threshold.steps ?? 0;
    return { badge, at, got: earned.some((e) => e.child_id === childId && e.badge_id === badge.id) || steps >= at };
  });
}

/** Le prochain badge à gagner : celui au seuil le plus bas parmi ceux qui manquent. */
export function nextBadge(statuses: BadgeStatus[]): BadgeStatus | null {
  return statuses.filter((s) => !s.got).sort((a, b) => a.at - b.at)[0] ?? null;
}
