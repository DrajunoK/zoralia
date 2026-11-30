import { badgeStatuses, nextBadge } from '../../lib/badges';
import { useChild } from '../../state/child';
import { useBadges, useChildBadges, useFamilyCtx } from '../../state/family';
import { BadgeArt } from '../../ui/GameArt';
import { Gauge } from '../../ui/kit';
import PlayTile from '../../ui/PlayTile';

/** Tuile des badges : combien sont gagnés et la distance jusqu'au prochain. */
export default function BadgeTile() {
  const { settings } = useFamilyCtx();
  const { child, steps } = useChild();
  const badges = useBadges();
  const earned = useChildBadges();
  if (!child) return null;
  const statuses = badgeStatuses(badges.data ?? [], earned.data ?? [], child.id, steps, settings.settings.badge_thresholds);
  const got = statuses.filter((s) => s.got).length;
  const next = nextBadge(statuses);
  return (
    <PlayTile to="badges" n={3} accent="#f2a60c" colors={['#ffbd2e', '#ffd978']} title="Mes badges" art={<BadgeArt />}>
      <small><b>{got}</b> sur {statuses.length} gagné{got > 1 ? 's' : ''}</small>
      {next ? (
        <>
          <small>{next.badge.name} dans <b>{Math.max(0, next.at - steps)} pas</b></small>
          <Gauge value={Math.min(steps, next.at)} max={next.at} label={`Prochain badge : ${next.badge.name}`} />
        </>
      ) : statuses.length > 0 && <small>Tu les as tous, champion !</small>}
    </PlayTile>
  );
}
