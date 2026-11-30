import { badgeStatuses } from '../../lib/badges';
import { useChild } from '../../state/child';
import { useBadges, useChildBadges, useFamilyCtx } from '../../state/family';

const ICONS: Record<string, string> = { seedling: '🌱', compass: '🧭', shield: '🛡️', medal: '🎖️', trophy: '🏆', star: '⭐' };

export default function Badges() {
  const { settings } = useFamilyCtx();
  const { child, steps } = useChild();
  const badges = useBadges();
  const earned = useChildBadges();
  if (!child) return null;
  return (
    <>
      <h1>🏅 Mes badges</h1>
      <div className="badge-grid">
        {badgeStatuses(badges.data ?? [], earned.data ?? [], child.id, steps, settings.settings.badge_thresholds).map(({ badge: b, at, got }) => (
            <article key={b.id} className={`card badge ${got ? 'got' : 'locked'}`}>
              <div className="badge-icon" aria-hidden>{got ? ICONS[b.icon_key] ?? '⭐' : '🔒'}</div>
              <strong>{b.name}</strong>
              <small>{got ? b.description : `À ${at} pas`}</small>
            </article>
        ))}
      </div>
    </>
  );
}
