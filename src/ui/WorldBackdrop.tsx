import type { CSSProperties, ReactNode } from 'react';

// Le décor vivant derrière toutes les pages d'un enfant : ciel (couleurs posées en CSS), choses qui volent,
// petites particules et un paysage en bas de l'écran. Tout est décoratif, sans aucune interaction.

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

const FLYERS: Record<string, string[]> = {
  aventuriers: ['🦅', '🦋', '☁️'], princesses: ['🦋', '🎈', '🕊️'], pirates: ['🕊️', '☁️', '🪁'], espace: ['🚀', '🛸', '☄️'], dinosaures: ['🦋', '🪶', '☁️'],
};
const PARTICLES: Record<string, string> = { aventuriers: 'firefly', princesses: 'petal', pirates: 'bubble', espace: 'star', dinosaures: 'leaf' };

const hill = (y: number, d: number) => `M0 ${y}Q150 ${y - d} 300 ${y}T600 ${y}T900 ${y}T1200 ${y}V240H0Z`;
const Sway = ({ x, y, d = 0, children }: { x: number; y: number; d?: number; children: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}><g className="ws-sway" style={delay(d)}>{children}</g></g>
);
const Pine = <><rect x="-5" y="-10" width="10" height="16" fill="#7a4a22" /><path d="M0-84 24-46H11l22 32h-66l22-32h-13Z" fill="#2f8a4c" /></>;
const Fern = <>{['M0 0Q-10-40-48-50-20-26 0 0Z', 'M0 0Q-2-56-14-76 14-46 0 0Z', 'M0 0Q10-50 46-62 24-28 0 0Z'].map((d) => <path key={d} d={d} fill="#2f8f3f" />)}</>;

const LAND: Record<string, ReactNode> = {
  aventuriers: (
    <>
      <path d={hill(130, 90)} fill="#9bd98a" />
      <g transform="translate(900 40)" fill="#d6ceec" stroke="#6d5f8f" strokeWidth="3" strokeLinejoin="round">
        <path d="M0 110V40h30v70ZM90 110V40h30v70ZM30 110V60h60v50Z" /><path d="M-4 42 15 8l19 34ZM86 42l19-34 19 34Z" fill="#ec5a4f" />
      </g>
      <path d={hill(180, 56)} fill="#55b562" />
      {[60, 130, 330, 760, 1090, 1150].map((x, i) => <Sway key={x} x={x} y={196 + (i % 2) * 14} d={-i}>{Pine}</Sway>)}
    </>
  ),
  princesses: (
    <>
      {['#ff7aa8', '#ffc14d', '#fff07a', '#8fe0a0', '#7fc4ff'].map((c, i) => <circle key={c} cx="600" cy="300" r={270 - i * 14} fill="none" stroke={c} strokeWidth="14" opacity=".45" />)}
      <path d={hill(140, 80)} fill="#ffb0d8" />
      <g transform="translate(220 30)" fill="#ffd3ec" stroke="#9c4f8c" strokeWidth="3" strokeLinejoin="round">
        <path d="M0 120V44h26v76ZM94 120V44h26v76ZM26 120V66h68v54Z" /><path d="M-4 46q17-8 17-42 0 34 17 42ZM90 46q17-8 17-42 0 34 17 42ZM38 68q22-10 22-52 0 42 22 52Z" fill="#9b6cf0" />
      </g>
      <path d={hill(186, 50)} fill="#f56bb3" />
      {[70, 160, 420, 690, 820, 1060, 1140].map((x, i) => <Sway key={x} x={x} y={200 + (i % 3) * 10} d={-i * 0.6}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 9} cy={Math.sin((a * Math.PI) / 180) * 9} r="7" fill="#fff" />)}<circle r="6" fill="#ffc93c" /></Sway>)}
    </>
  ),
  pirates: (
    <>
      <ellipse cx="950" cy="170" rx="130" ry="36" fill="#ffd783" />
      <path d="M950 164q24-60-4-110" fill="none" stroke="#8a5a2b" strokeWidth="14" strokeLinecap="round" />
      <Sway x={946} y={54}>{['M0 0q-44-30-76 10 40-14 76-10Z', 'M0 0q-20-54-72-40 46 8 72 40Z', 'M0 0q18-58 72-38-46-2-72 38Z', 'M0 0q50-24 70 20-34-24-70-20Z'].map((d) => <path key={d} d={d} fill="#38a85a" />)}</Sway>
      <g transform="translate(260 150)"><g className="ws-rock">
        <path d="M0-4V-110" stroke="#5a3515" strokeWidth="7" /><path d="M6-100q54 8 60 48-30-8-60 0ZM-6-86q-44 14-48 58 24-8 48-4Z" fill="#fff7ea" stroke="#5a3515" strokeWidth="3" />
        <path d="M-70-20H80Q68 24 36 26h-72Q-62 16-70-20Z" fill="#9a5426" stroke="#5a3515" strokeWidth="4" />
      </g></g>
      {[['#35b3e0', 160, ''], ['#2193cb', 186, 'slow'], ['#16709f', 214, '']].map(([c, y, k]) => <path key={c as string} className={`ws-surf ${k}`} d={`M-240 ${y}${'q60-26 120 0t120 0'.repeat(7)}V240H-240Z`} fill={c as string} />)}
    </>
  ),
  espace: (
    <>
      <path d={hill(150, 70)} fill="#6f6aa6" />
      <g transform="translate(930 150)"><path d="M-60 20a60 54 0 0 1 120 0Z" fill="#9fe6ff" stroke="#241d55" strokeWidth="4" /><path d="M0-34v-26" stroke="#241d55" strokeWidth="4" /><circle className="ws-twinkle" cy="-64" r="7" fill="#ff5a5a" /></g>
      <path d={hill(190, 44)} fill="#9a95c9" />
      {[[90, 214, 36], [320, 200, 22], [560, 222, 44], [760, 206, 18], [1100, 216, 30]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.34} fill="#7d77b0" />)}
    </>
  ),
  dinosaures: (
    <>
      {[0, -1.6, -3.2].map((d) => <g key={d} transform="translate(940 46)"><circle className="ws-puff" style={delay(d)} r="22" fill="#fff" opacity=".85" /></g>)}
      <path d="M840 180 915 58h50l80 122Z" fill="#9a5340" /><path d="M915 58h50l14 24q-10 20-20 2-8 30-20 2-10 18-18-2l-18 6Z" fill="#ff6a24" />
      <path d={hill(160, 66)} fill="#b5d65c" />
      <g transform="translate(250 160)" fill="#3cb391"><g className="ws-neck"><path d="M0 6q40-26 40-90 4-26 30-22 26 4 20 20-6 12-26 8 4 66-24 100Z" /><circle cx="66" cy="-92" r="4" fill="#12352c" /></g><ellipse cx="-14" cy="8" rx="66" ry="34" /><path d="M-68 10q-50 6-58-26 26 20 62 8Z" /></g>
      <path d={hill(196, 40)} fill="#6bab38" />
      {[60, 450, 640, 1080, 1160].map((x, i) => <Sway key={x} x={x} y={214 + (i % 2) * 8} d={-i}>{Fern}</Sway>)}
    </>
  ),
};

export default function WorldBackdrop({ slug }: { slug: string }) {
  return (
    <div className={`backdrop bd-${slug}`} aria-hidden="true">
      {(FLYERS[slug] ?? FLYERS.aventuriers).map((f, i) => <span key={f} className={`flyer f${i}`}>{f}</span>)}
      {Array.from({ length: 16 }, (_, i) => <i key={i} className={`bit ${PARTICLES[slug] ?? 'firefly'}`} style={{ '--n': i } as CSSProperties} />)}
      <svg className="world-scene land" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" focusable="false">{LAND[slug] ?? LAND.aventuriers}</svg>
    </div>
  );
}
