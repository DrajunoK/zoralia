import { useState, type CSSProperties } from 'react';
import { badgeStatuses, nextBadge } from '../../lib/badges';
import { useChild } from '../../state/child';
import { useBadges, useChildBadges, useFamilyCtx } from '../../state/family';
import BadgeMedal, { MEDAL_COLORS } from '../../ui/BadgeMedal';
import { Card, Gauge } from '../../ui/kit';
import PageTitle from '../../ui/PageTitle';

// La description enregistrée de ce badge date de l'époque où les missions donnaient des pépites.
const TEXTS: Record<string, string> = { 'petit-aventurier': 'Tes premiers pas sont faits !' };

export default function Badges() {
  const { settings } = useFamilyCtx();
  const { child, steps } = useChild();
  const badges = useBadges();
  const earned = useChildBadges();
  const [spun, setSpun] = useState<{ id: string; turn: number } | null>(null);
  if (!child) return null;
  const statuses = badgeStatuses(badges.data ?? [], earned.data ?? [], child.id, steps, settings.settings.badge_thresholds);
  const got = statuses.filter((s) => s.got).length;
  const next = nextBadge(statuses);

  return (
    <>
      <PageTitle icon="🏅">Mes badges</PageTitle>
      <Card className="trophy-card">
        <p className="trophy-count"><b>{got}</b> sur {statuses.length} badge{got > 1 ? 's' : ''} gagné{got > 1 ? 's' : ''}</p>
        <div className="trophy-stars" aria-hidden="true">{statuses.map((s, i) => (
          <span key={s.badge.id} className={s.got ? 'on' : ''} style={{ '--n': i } as CSSProperties}>
            <svg viewBox="0 0 24 24" width="38" height="38"><path d="M12 1.8 15.1 8.4l7.1.9-5.2 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.2-5 7.1-.9Z" fill="currentColor" strokeLinejoin="round" /></svg>
          </span>
        ))}</div>
        {next ? (
          <>
            <p>Prochain : <b>{next.badge.name}</b>, encore <b>{Math.max(0, next.at - steps)} pas</b></p>
            <Gauge value={Math.min(steps, next.at)} max={next.at} label={`Prochain badge : ${next.badge.name}`} />
          </>
        ) : statuses.length > 0 && <p><b>Tu les as tous, champion !</b> 🎉</p>}
      </Card>

      <div className="medals">
        {statuses.map(({ badge: b, at, got: won }, i) => {
          const [light, dark] = MEDAL_COLORS[b.icon_key] ?? MEDAL_COLORS.star;
          const turn = spun?.id === b.id ? spun.turn : 0;
          return (
            <button key={b.id} type="button" className={`medal-card ${won ? 'got' : 'locked'} ${next?.badge.id === b.id ? 'next' : ''}`}
              style={{ '--c': light, '--d': dark, '--n': i } as CSSProperties} onClick={() => setSpun({ id: b.id, turn: turn + 1 })}>
              <span className="medal-stage">
                {/* la clé relance la pirouette à chaque toucher */}
                <span key={turn} className={`medal-spin ${turn ? 'go' : ''}`}><span className="medal-swing"><BadgeMedal icon={b.icon_key} /></span></span>
                {!won && <span className="medal-lock" aria-hidden="true">🔒</span>}
              </span>
              <strong>{b.name}</strong>
              {won ? <><small>{TEXTS[b.slug] ?? b.description}</small><span className="medal-won">Gagné !</span></>
                : <><small>Encore {Math.max(0, at - steps)} pas ({Math.min(steps, at)} sur {at})</small><Gauge value={Math.min(steps, at)} max={at} label={`${b.name} : ${Math.min(steps, at)} pas sur ${at}`} /></>}
            </button>
          );
        })}
      </div>
    </>
  );
}
