import { WORLDS } from '../lib/worldmap';
import { AVATARS, COLORS } from '../lib/themes';
import TreasureChest from './TreasureChest';

// La tuile « Ma carte » : un bout de route dans l'univers de l'enfant, son avatar et le prochain coffre au bout.
// L'avatar avance sur la route à mesure qu'il s'en approche.

type P = [number, number];
const ROAD: P[] = [[22, 112], [90, 40], [150, 152], [230, 78]];

/** Point d'une courbe de Bézier cubique à la fraction t. */
export function bezier(t: number, [a, b, c, d]: P[]): P {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]) as P;
}

export default function MapArt({ slug, territory, avatar, color, progress }: { slug: string; territory: number; avatar: string; color: string; progress: number }) {
  const region = (WORLDS[slug] ?? WORLDS.aventuriers).regions[territory];
  const [x, y] = bezier(0.08 + Math.min(1, Math.max(0, progress)) * 0.74, ROAD);
  const road = `M${ROAD[0]}C${ROAD[1]} ${ROAD[2]} ${ROAD[3]}`;
  return (
    <>
      <svg className="world-scene game-art" viewBox="0 0 280 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
        <ellipse cx="60" cy="196" rx="260" ry="96" fill={region.ground[0]} />
        <ellipse cx="250" cy="206" rx="250" ry="92" fill={region.ground[1]} />
        <path d={road} fill="none" stroke="#6b4a2a" strokeWidth="19" strokeLinecap="round" opacity=".55" />
        <path d={road} fill="none" stroke="#fff3d6" strokeWidth="13" strokeLinecap="round" />
        <path className="ws-march" d={road} fill="none" stroke="#e8a13a" strokeWidth="3" strokeDasharray="6 12" strokeLinecap="round" />
        {([[region.deco[0], 56, 40, 24], [region.deco[1], 132, 30, 22], [region.deco[2], 196, 134, 22], [region.landmark, 176, 28, 34], [region.deco[3], 100, 136, 20]] as const).map(([e, ex, ey, size], i) => (
          <g key={i} transform={`translate(${ex} ${ey})`}><g className="ws-sway" style={{ animationDelay: `${-i * 0.7}s` }}><text fontSize={size} textAnchor="middle" dominantBaseline="middle">{e}</text></g></g>
        ))}
        <g transform="translate(212 46)"><svg width="52" height="48" viewBox="0 0 120 112" overflow="visible"><TreasureChest open={false} next uid="tuile" /></svg></g>
        <g transform={`translate(${x} ${y})`}>
          <ellipse cy="16" rx="15" ry="4" fill="#000" opacity=".22" />
          <g className="ws-hop">
            <circle cy="-6" r="19" fill={COLORS[color] ?? COLORS.sun} stroke="#fff" strokeWidth="4" />
            <circle cy="-6" r="21.5" fill="none" stroke="#3a2f66" strokeWidth="2" />
            <text y="-5" fontSize="22" textAnchor="middle" dominantBaseline="middle">{AVATARS[avatar] ?? '🦊'}</text>
          </g>
        </g>
      </svg>
    </>
  );
}
