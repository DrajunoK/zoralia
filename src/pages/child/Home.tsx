import { Link } from 'react-router-dom';
import { REWARD_ICONS } from '../../lib/themes';
import { useChild } from '../../state/child';
import { useFamilyCtx, useRewards, useTreasure } from '../../state/family';
import { Avatar, Card, Coins, Empty, Gauge, Nugget } from '../../ui/kit';
import IntroVideoButton from '../../ui/IntroVideo';
import TreasureChest from '../../ui/TreasureChest';
import WorldScene from '../../ui/WorldScene';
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

  const affordable = (rewards.data ?? []).filter((r) => r.is_active && r.cost <= balance).slice(0, 3);
  const t = treasure.data;

  return (
    <>
      <section className="card welcome">
        <div className="welcome-text">
          <h1>Bienvenue dans ton aventure, {child.display_name} ! <span aria-hidden>{theme.heroEmoji}</span></h1>
          <div className="welcome-actions">
            <Link to="univers" className="btn ghost">🎨 Mon univers</Link>
            <IntroVideoButton label="🎬 Comment ça marche ?" />
          </div>
        </div>
        <div className="welcome-scene" aria-hidden="true">
          <WorldScene slug={theme.slug} align="xMidYMid" />
          <span className="portal-avatar"><Avatar avatar={child.avatar_key} color={child.color_key} size={76} /></span>
        </div>
      </section>

      <div className="play-grid">
        <DiceTile />
        <ScratchTile />
        <MapTile />
        <BadgeTile />
      </div>

      <div className="two-col">
        <Card title="🎁 Boutique" action={<Link to="boutique" className="link">Voir la boutique</Link>}>
          {affordable.length === 0 ? <Empty>Ouvre des coffres sur la carte pour gagner des pépites !</Empty>
            : <ul className="list">{affordable.map((r) => <li key={r.id}><span className="home-reward"><i aria-hidden>{REWARD_ICONS[r.image_key] ?? '🎁'}</i>{r.title}</span><Coins n={r.cost} /></li>)}</ul>}
        </Card>
        {settings.treasure_enabled && t && t.status !== 'archived' && (
          <Card title="🏆 Trésor commun" action={<Link to="tresor" className="link">Contribuer</Link>}>
            <div className="home-chest"><TreasureChest open={t.status !== 'active'} next uid="accueil" /></div>
            <p className="center">{t.title}</p>
            <Gauge value={t.current_points} max={t.target_points} label="Trésor commun" />
            <p className="muted center">{t.current_points} / {t.target_points} <Nugget /> pépites</p>
          </Card>
        )}
      </div>
    </>
  );
}
