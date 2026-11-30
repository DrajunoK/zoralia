import { Link } from 'react-router-dom';
import { useChild } from '../../state/child';
import { useFamilyCtx, useRewards, useTreasure } from '../../state/family';
import { Card, Coins, Empty, Gauge } from '../../ui/kit';
import IntroVideoButton from '../../ui/IntroVideo';
import BadgeTile from './BadgeTile';
import DiceTile from './DiceTile';
import MapTile from './MapTile';
import ScratchTile from './ScratchTile';

export default function Home() {
  const { theme, settings } = useFamilyCtx();
  const { child, balance } = useChild();
  const rewards = useRewards();
  const treasure = useTreasure();
  if (!child) return null;

  const affordable = (rewards.data ?? []).filter((r) => r.is_active && r.cost <= balance).slice(0, 2);
  const t = treasure.data;

  return (
    <>
      <Card className="welcome">
        <h1>Bienvenue dans ton aventure, {child.display_name} ! <span aria-hidden>{theme.heroEmoji}</span></h1>
        <div className="welcome-actions">
          <Link to="univers" className="btn ghost">🎨 Mon univers</Link>
          <IntroVideoButton label="🎬 Comment ça marche ?" />
        </div>
      </Card>

      <div className="play-grid">
        <DiceTile />
        <ScratchTile />
      </div>
      <div className="play-grid">
        <MapTile />
        <BadgeTile />
      </div>

      <div className="two-col">
        <Card title="🎁 Boutique" action={<Link to="boutique" className="link">Voir la boutique</Link>}>
          {affordable.length === 0 ? <Empty>Ouvre des coffres sur la carte pour gagner des pépites !</Empty>
            : <ul className="list">{affordable.map((r) => <li key={r.id}><span>{r.title}</span><Coins n={r.cost} /></li>)}</ul>}
        </Card>
        {settings.treasure_enabled && t && t.status !== 'archived' && (
          <Card title="🏆 Trésor commun" action={<Link to="tresor" className="link">Contribuer</Link>}>
            <p>{t.title}</p>
            <Gauge value={t.current_points} max={t.target_points} label="Trésor commun" />
            <p className="muted">{t.current_points} / {t.target_points} pépites</p>
          </Card>
        )}
      </div>
    </>
  );
}
