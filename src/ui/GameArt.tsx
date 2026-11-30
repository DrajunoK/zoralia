import type { CSSProperties, ReactNode } from 'react';

// Les dessins animés des tuiles de jeu. Ils partagent les mouvements des décors d'univers (classes ws-*).

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });
const STAR = 'M0-9 2.6-2.6 9 0 2.6 2.6 0 9-2.6 2.6-9 0-2.6-2.6Z';

/** Le fond est peint par la tuile (CSS) ; le dessin reste entier, centré, et les rayons débordent jusqu'aux bords. */
function Frame({ rays, children }: { rays: boolean; children: ReactNode }) {
  return (
    <svg className="world-scene game-art" viewBox="0 -10 200 158" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      {rays && (
        <g transform="translate(100 74)"><g className="ws-spin">
          {Array.from({ length: 14 }, (_, i) => <path key={i} d="M0 0-34-330h68Z" fill="#fff" opacity=".24" transform={`rotate(${i * (360 / 14)})`} />)}
          <circle r="330" fill="none" />
        </g></g>
      )}
      {children}
      {[[-30, 30, 0], [14, 88, -0.4], [34, 20, -0.9], [170, 28, -0.6], [214, 92, -1.2], [236, 36, -0.2], [160, 124, -1.5], [44, 126, -1.1]].map(([x, y, d], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><path className="ws-twinkle" style={delay(d)} d={STAR} fill={i % 2 ? '#ffe45c' : '#fff'} /></g>
      ))}
    </svg>
  );
}

const Pip = ({ x, y, rx = 6, ry = 6 }: { x: number; y: number; rx?: number; ry?: number }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#3a2f66" />;

export function DiceArt({ ready }: { ready: boolean }) {
  return (
    <Frame rays={ready}>
      <ellipse cx="100" cy="132" rx="44" ry="8" fill="#7a2f5a" opacity=".25" />
      <g transform="translate(100 82)"><g className={ready ? 'ws-roll' : 'ws-bob'}>
        <g stroke="#3a2f66" strokeWidth="3.5" strokeLinejoin="round">
          <path d="M0-50 44-26 0-2-44-26Z" fill="#fff" />
          <path d="M-44-26 0-2v50l-44-24Z" fill="#f1ecff" />
          <path d="M44-26 0-2v50l44-24Z" fill="#d9d0f7" />
        </g>
        <Pip x={0} y={-26} rx={9} ry={5} />
        <Pip x={-31} y={-8} rx={5} ry={6.5} /><Pip x={-13} y={24} rx={5} ry={6.5} />
        <Pip x={13} y={24} rx={5} ry={6.5} /><Pip x={22} y={8} rx={5} ry={6.5} /><Pip x={31} y={-8} rx={5} ry={6.5} />
      </g></g>
    </Frame>
  );
}

export function ScratchArt({ ready }: { ready: boolean }) {
  return (
    <Frame rays={ready}>
      <g transform="translate(100 80)"><g className={ready ? 'ws-wiggle' : 'ws-bob'}>
        <rect x="-66" y="-48" width="132" height="96" rx="14" fill="#ffe45c" stroke="#3a2f66" strokeWidth="3.5" />
        <path d="M-66-26H66" stroke="#3a2f66" strokeWidth="2.5" strokeDasharray="5 6" />
        {[-40, -26, -12, 2, 16, 30].map((x) => <circle key={x} cx={x + 5} cy="-37" r="3.5" fill="#ff5f8f" />)}
        {[-38, 0, 38].flatMap((x, i) => [-6, 26].map((y, j) => (
          <g key={`${i}${j}`}>
            <rect x={x - 15} y={y - 12} width="30" height="26" rx="7" fill={i === 1 && j === 0 ? '#fff' : '#c3c8d6'} stroke="#3a2f66" strokeWidth="2.5" />
            {i === 1 && j === 0
              ? <path d="M-8 6-4-6 5-7 9 3 0 8Z" transform={`translate(${x} ${y})`} fill="#ffc93c" stroke="#a86a00" strokeWidth="1.8" strokeLinejoin="round" />
              : <path d="M-9 6 5-8M-3 9 9-3" transform={`translate(${x} ${y})`} stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".85" />}
          </g>
        )))}
        <g transform="translate(46 34)"><g className="ws-scrub"><circle r="17" fill="#ffc93c" stroke="#8a5200" strokeWidth="3" /><circle r="10" fill="none" stroke="#fff3a6" strokeWidth="3" /></g></g>
      </g></g>
    </Frame>
  );
}

export function BadgeArt() {
  return (
    <Frame rays>
      <g transform="translate(100 18)"><g className="ws-medal">
        <path d="M-34-22h26L10 46-10 54Z" fill="#ff5f6d" stroke="#3a2f66" strokeWidth="3" strokeLinejoin="round" />
        <path d="M34-22H8L-10 46l20 8Z" fill="#5a9bff" stroke="#3a2f66" strokeWidth="3" strokeLinejoin="round" />
        <circle cy="76" r="38" fill="#ffd23f" stroke="#8a5200" strokeWidth="4" />
        <circle cy="76" r="28" fill="#ffe889" stroke="#e8a400" strokeWidth="3" />
        <path d="m0 56 6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2Z" fill="#ff9f1c" stroke="#8a5200" strokeWidth="2.5" strokeLinejoin="round" />
      </g></g>
    </Frame>
  );
}
