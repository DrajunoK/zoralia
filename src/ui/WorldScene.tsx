import { useId, type CSSProperties, type ReactNode } from 'react';

// Les cinq univers en vignettes vectorielles animées (viewBox 300 × 320). Le bas-centre reste calme : l'avatar s'y pose.
// Chaque forme animée est placée par un <g transform> puis animée par un <g> intérieur : le CSS remplacerait sinon la position.

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

function Sky({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient></defs>
      <rect width="300" height="320" fill={`url(#${id})`} />
    </>
  );
}

const Sun = ({ x, y, r = 24 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y})`}><circle className="ws-glow" r={r * 1.7} fill="#fff3a8" opacity=".55" /><circle r={r} fill="#ffd23f" /></g>
);

const Cloud = ({ x, y, s = 1, d = 0 }: { x: number; y: number; s?: number; d?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><g className="ws-drift" style={delay(d)}><path d="M0 18a14 14 0 0 1 20-13 20 20 0 0 1 36 3 12 12 0 0 1 4 23H8A9 9 0 0 1 0 18Z" fill="#fff" opacity=".92" /></g></g>
);

const Pine = ({ x, y, s = 1, d = 0 }: { x: number; y: number; s?: number; d?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><g className="ws-sway" style={delay(d)}>
    <rect x="-4" y="-8" width="8" height="12" fill="#7a4a22" />
    <path d="M0-70 20-38H9l18 26H-27l18-26h-11Z" fill="#2f8a4c" stroke="#1d5c33" strokeWidth="3" strokeLinejoin="round" />
  </g></g>
);

function Aventuriers({ id }: { id: string }) {
  return (
    <>
      <Sky id={id} from="#7fd0ff" to="#e9fbd2" />
      <Sun x={244} y={66} />
      <Cloud x={30} y={52} />
      <path d="M0 205Q70 140 150 190T300 175V320H0Z" fill="#9bd98a" />
      <g stroke="#6d5f8f" strokeWidth="3" strokeLinejoin="round">
        <path d="M108 200V132h84v68Z" fill="#e8e2f6" />
        <path d="M88 200V112h30v88ZM182 200V112h30v88Z" fill="#d6ceec" />
        <path d="M132 132V88h36v44Z" fill="#e8e2f6" />
        <path d="M84 114 103 76l19 38ZM178 114l19-38 19 38ZM126 90l24-40 24 40Z" fill="#ec5a4f" />
        <path d="M138 200v-26a12 12 0 0 1 24 0v26Z" fill="#7a4a22" />
      </g>
      <path d="M150 50V28" stroke="#6d5f8f" strokeWidth="3" />
      <g transform="translate(151 29)"><path className="ws-flag" d="M0 0h30l-8 8 8 8H0Z" fill="#ffc93c" /></g>
      {[103, 197].map((x) => <rect key={x} x={x - 5} y="128" width="10" height="16" rx="5" fill="#5b4a86" />)}
      <path d="M0 238Q80 198 160 232T300 222V320H0Z" fill="#55b562" />
      <Pine x={34} y={250} s={1.15} /><Pine x={68} y={232} s={0.75} d={-1.2} /><Pine x={262} y={244} s={1.05} d={-2} /><Pine x={232} y={226} s={0.65} d={-0.6} />
      {[[52, 150], [250, 140], [88, 62], [214, 96], [272, 188]].map(([x, y], i) => <circle key={i} className="ws-firefly" style={delay(-i * 0.9)} cx={x} cy={y} r="4" fill="#fff36b" stroke="#fff" strokeOpacity=".7" strokeWidth="3" />)}
    </>
  );
}

function Princesses({ id }: { id: string }) {
  return (
    <>
      <Sky id={id} from="#ffb8e2" to="#e4d3ff" />
      {['#ff7aa8', '#ffc14d', '#fff07a', '#8fe0a0', '#7fc4ff'].map((c, i) => <circle key={c} cx="150" cy="214" r={136 - i * 9} fill="none" stroke={c} strokeWidth="9" opacity=".6" />)}
      <g stroke="#9c4f8c" strokeWidth="3" strokeLinejoin="round">
        <path d="M104 204v-72h92v72Z" fill="#ffd3ec" />
        <path d="M86 204V114h28v90ZM186 204V114h28v90Z" fill="#ffbfe2" />
        <path d="M133 132V86h34v46Z" fill="#ffe3f4" />
        <path d="M80 116q20-12 20-52 0 40 20 52ZM180 116q20-12 20-52 0 40 20 52ZM126 88q24-14 24-58 0 44 24 58Z" fill="#9b6cf0" />
        <path d="M137 204v-30a13 13 0 0 1 26 0v30Z" fill="#c0508f" />
      </g>
      <g transform="translate(150 22)"><path className="ws-heart" d="M0 8C-14-2-9-14 0-6 9-14 14-2 0 8Z" fill="#ff4f93" /></g>
      {[100, 150, 200].map((x) => <circle key={x} cx={x} cy={x === 150 ? 112 : 142} r="7" fill="#fff3a8" stroke="#9c4f8c" strokeWidth="3" />)}
      <Cloud x={6} y={166} s={1.2} d={-3} /><Cloud x={226} y={172} s={1.1} />
      <path d="M0 236Q75 196 150 226T300 218V320H0Z" fill="#ff93cb" />
      <path d="M0 276Q90 240 180 270T300 262V320H0Z" fill="#f56bb3" />
      {[[28, 258], [62, 276], [244, 252], [276, 280], [214, 292]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><g className="ws-sway" style={delay(-i * 0.7)}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 7} cy={Math.sin((a * Math.PI) / 180) * 7} r="5.5" fill="#fff" />)}<circle r="4.5" fill="#ffc93c" /></g></g>)}
      {[[44, 0], [108, -2.4], [196, -1.1], [258, -3.5], [150, -4.6]].map(([x, d], i) => <g key={i} transform={`translate(${x} 0)`}><ellipse className="ws-fall" style={delay(d)} rx="6" ry="3.5" fill={i % 2 ? '#fff' : '#ff5fa8'} /></g>)}
    </>
  );
}

const wave = (y: number) => `M-120 ${y}${'q30-16 60 0t60 0'.repeat(5)}V320H-120Z`;

function Pirates({ id }: { id: string }) {
  return (
    <>
      <Sky id={id} from="#59c8f7" to="#fff0c4" />
      <Sun x={52} y={62} r={22} />
      <Cloud x={188} y={34} />
      {[[100, 66, 0], [128, 84, -1.5]].map(([x, y, d], i) => <g key={i} transform={`translate(${x} ${y})`}><path className="ws-drift" style={delay(d)} d="M-12 0q6-9 12 0 6-9 12 0" fill="none" stroke="#2c4a6b" strokeWidth="3" strokeLinecap="round" /></g>)}
      <ellipse cx="252" cy="212" rx="52" ry="18" fill="#ffd783" />
      <path d="M252 210q12-36-2-66" fill="none" stroke="#8a5a2b" strokeWidth="9" strokeLinecap="round" />
      <g transform="translate(250 144)"><g className="ws-sway">{['M0 0q-26-18-44 6 24-8 44-6Z', 'M0 0q-12-32-42-24 26 4 42 24Z', 'M0 0q10-34 42-22-26 2-42 22Z', 'M0 0q30-14 40 12-20-14-40-12Z'].map((d) => <path key={d} d={d} fill="#38a85a" stroke="#1f6e39" strokeWidth="2.5" strokeLinejoin="round" />)}<circle cx="2" cy="6" r="6" fill="#7a4a22" /></g></g>
      <g transform="translate(130 196)"><g className="ws-rock">
        <path d="M0-6V-130" stroke="#5a3515" strokeWidth="6" strokeLinecap="round" />
        <path d="M6-116q50 8 56 44-30-6-56 0Z" fill="#fff7ea" stroke="#5a3515" strokeWidth="3" strokeLinejoin="round" />
        <path d="M6-66q58 4 62 40-34-8-62 0ZM-6-96q-42 14-46 62 24-8 46-4Z" fill="#ffefd6" stroke="#5a3515" strokeWidth="3" strokeLinejoin="round" />
        <path d="M0-130h30v20H0Z" fill="#22202e" /><circle cx="15" cy="-122" r="4.5" fill="#fff" /><path d="m8-116 14 4m0-4-14 4" stroke="#fff" strokeWidth="2" />
        <path d="M-72-26H82Q70 20 36 22h-76Q-64 12-72-26Z" fill="#9a5426" stroke="#5a3515" strokeWidth="4" strokeLinejoin="round" />
        <path d="M-66-12H76" stroke="#ffc93c" strokeWidth="5" />
        {[-36, -6, 24].map((x) => <circle key={x} cx={x} cy="4" r="6" fill="#3a2410" stroke="#ffc93c" strokeWidth="2.5" />)}
      </g></g>
      <path className="ws-wave" d={wave(212)} fill="#35b3e0" />
      <path className="ws-wave slow" d={wave(240)} fill="#2193cb" />
      <path className="ws-wave" style={delay(-3)} d={wave(276)} fill="#16709f" />
    </>
  );
}

function Espace({ id }: { id: string }) {
  return (
    <>
      <Sky id={id} from="#120f38" to="#52309a" />
      {[[24, 40], [66, 148], [112, 28], [158, 74], [206, 22], [276, 108], [236, 168], [36, 206], [130, 128], [284, 38], [92, 84], [186, 128]].map(([x, y], i) => <circle key={i} className="ws-twinkle" style={delay(-i * 0.47)} cx={x} cy={y} r={i % 3 ? 2 : 3.4} fill="#fff" />)}
      <g transform="translate(78 92)"><g className="ws-bob">
        <ellipse rx="58" ry="16" transform="rotate(-18)" fill="none" stroke="#ffe08a" strokeWidth="7" />
        <circle r="32" fill="#ff9d45" /><path d="M-30-10q30 10 60-4M-31 10q30 10 62-6" fill="none" stroke="#e5702a" strokeWidth="6" />
        <path d="M-55 18Q-10 22 55-18" fill="none" stroke="#ffe08a" strokeWidth="7" />
      </g></g>
      <g transform="translate(250 66)"><g className="ws-bob" style={delay(-2)}><circle r="19" fill="#4fe0c4" /><circle cx="-6" cy="-5" r="6" fill="#a4f3e2" /><circle cx="8" cy="7" r="4" fill="#2fb59c" /></g></g>
      <g transform="translate(206 150) rotate(28)"><g className="ws-hover">
        <path className="ws-flame" d="M-11 40Q-8 70 0 82 8 70 11 40Z" fill="#ffc93c" />
        <path d="M-16 14-34 46l20-6ZM16 14l18 32-20-6Z" fill="#ff5a5a" stroke="#241d55" strokeWidth="3" strokeLinejoin="round" />
        <path d="M0-54C24-32 22 14 15 42h-30C-22 14-24-32 0-54Z" fill="#f4f2ff" stroke="#241d55" strokeWidth="3.5" />
        <path d="M-13-34Q0-60 13-34Z" fill="#ff5a5a" />
        <circle cy="-8" r="11" fill="#6fd6ff" stroke="#241d55" strokeWidth="3.5" />
      </g></g>
      <path d="M0 240Q80 206 160 232T300 222V320H0Z" fill="#9a95c9" />
      <path d="M0 278Q90 250 190 274T300 266V320H0Z" fill="#7d77b0" />
      {[[40, 258, 18], [250, 250, 24], [206, 292, 12], [86, 296, 14]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.42} fill="#625c94" />)}
    </>
  );
}

const Fern = ({ x, y, s = 1, d = 0 }: { x: number; y: number; s?: number; d?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><g className="ws-sway" style={delay(d)}>
    {['M0 0Q-8-34-40-42-16-22 0 0Z', 'M0 0Q-2-46-12-62 12-38 0 0Z', 'M0 0Q8-40 38-52 20-24 0 0Z', 'M0 0Q20-18 46-16 22-4 0 0Z'].map((p) => <path key={p} d={p} fill="#2f8f3f" stroke="#1d6029" strokeWidth="2.5" strokeLinejoin="round" />)}
  </g></g>
);

function Dinosaures({ id }: { id: string }) {
  return (
    <>
      <Sky id={id} from="#ffbf6b" to="#fff0bd" />
      <Sun x={50} y={58} r={20} />
      {[0, -1.6, -3.2].map((d) => <g key={d} transform="translate(224 86)"><circle className="ws-puff" style={delay(d)} r="15" fill="#fff" opacity=".85" /></g>)}
      <path d="M142 214 206 98h38l58 116Z" fill="#9a5340" stroke="#63301f" strokeWidth="4" strokeLinejoin="round" />
      <path d="M206 98h38l10 20q-8 16-16 2-6 24-16 2-8 14-14-2l-12 4Z" fill="#ff6a24" />
      <path d="M0 214Q70 176 150 204T300 196V320H0Z" fill="#b5d65c" />
      <g stroke="#17634f" strokeWidth="4" strokeLinejoin="round">
        <path d="M44 200Q6 204 4 178q22 18 52 4Z" fill="#3cb391" />
        {[62, 84, 126, 146].map((x) => <rect key={x} x={x} y="190" width="16" height="40" rx="7" fill="#2f9c7d" />)}
        <g transform="translate(140 184)"><g className="ws-neck">
          <path d="M-22 6Q14-24 14-82q2-24 26-22 24 2 22 18-2 12-24 10 4 62-20 100Z" fill="#3cb391" />
          <circle cx="42" cy="-90" r="4" fill="#12352c" stroke="none" />
          <path d="M46-76q8 2 13-3" fill="none" strokeWidth="3" strokeLinecap="round" />
        </g></g>
        <ellipse cx="104" cy="188" rx="58" ry="33" fill="#3cb391" />
      </g>
      {[[80, 176, 9], [108, 168, 7], [100, 196, 6], [130, 182, 5]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#8ee0b8" />)}
      <path d="M0 252Q90 216 180 246T300 236V320H0Z" fill="#6bab38" />
      <Fern x={34} y={266} s={1.1} /><Fern x={268} y={258} s={1.25} d={-1.4} />
      <g transform="translate(236 290)"><g className="ws-egg"><ellipse rx="13" ry="17" fill="#fff6dc" stroke="#a5813f" strokeWidth="3" /><circle cx="-4" cy="-4" r="3" fill="#7cc4a0" /><circle cx="5" cy="6" r="4" fill="#7cc4a0" /></g></g>
    </>
  );
}

const SCENES: Record<string, (p: { id: string }) => ReactNode> = {
  aventuriers: Aventuriers, princesses: Princesses, pirates: Pirates, espace: Espace, dinosaures: Dinosaures,
};

export default function WorldScene({ slug, align = 'xMidYMax' }: { slug: string; align?: 'xMidYMax' | 'xMidYMid' }) {
  const id = `sky${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const Scene = SCENES[slug] ?? Aventuriers;
  return (
    <svg className="world-scene" viewBox="0 0 300 320" preserveAspectRatio={`${align} slice`} aria-hidden="true" focusable="false">
      <Scene id={id} />
    </svg>
  );
}
