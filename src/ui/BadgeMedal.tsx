import type { ReactNode } from 'react';

// Les médailles des badges : une forme et une couleur par badge, dessinées en vecteurs.

export const MEDAL_COLORS: Record<string, [string, string]> = {
  seedling: ['#5fd07a', '#23823f'], compass: ['#58b8ff', '#1a62b0'], shield: ['#a98bff', '#5134b8'], medal: ['#ff8a5c', '#c23a22'], trophy: ['#ffd23f', '#c57a00'], star: ['#ff7fb6', '#c02f74'],
};

/** Étoile / rosette à `n` pointes autour de (0,0). */
const burst = (n: number, outer: number, inner: number) => `M${Array.from({ length: n * 2 }, (_, i) => {
  const a = (Math.PI * i) / n - Math.PI / 2, r = i % 2 ? inner : outer;
  return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
}).join('L')}Z`;
const scallop = (n: number, r: number) => {
  const p = (i: number, rr = r) => { const a = (2 * Math.PI * i) / n - Math.PI / 2; return `${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`; };
  return `M${p(0)}${Array.from({ length: n }, (_, i) => `Q${p(i + 0.5, r * 1.18)} ${p(i + 1)}`).join('')}Z`;
};

const FRAMES: Record<string, string> = {
  seedling: scallop(12, 54), compass: burst(8, 66, 50), shield: 'M0-62 56-44Q58 30 0 64-58 30-56-44Z', medal: burst(6, 64, 56), trophy: burst(16, 66, 55), star: burst(5, 68, 40),
};

const EMBLEMS: Record<string, ReactNode> = {
  seedling: (
    <>
      <path d="M-24 24q24-16 48 0v6h-48Z" fill="#9a6232" />
      <path d="M0 20V-6" stroke="#23823f" strokeWidth="6" strokeLinecap="round" />
      <g className="ws-leaf"><path d="M0-4Q-30 2-30-24-4-26 0-4Z" fill="#5fd07a" stroke="#23823f" strokeWidth="3" /><path d="M0-10Q4-36 30-32 28-6 0-10Z" fill="#8ee6a0" stroke="#23823f" strokeWidth="3" /></g>
    </>
  ),
  compass: (
    <>
      <circle r="29" fill="#eaf6ff" stroke="#1a62b0" strokeWidth="4" />
      {[0, 90, 180, 270].map((a) => <path key={a} d="M0-25v7" stroke="#1a62b0" strokeWidth="4" strokeLinecap="round" transform={`rotate(${a})`} />)}
      <g className="ws-needle"><path d="M0-22 8 0H-8Z" fill="#ff4f4f" /><path d="M0 22-8 0H8Z" fill="#5c6b80" /><circle r="4" fill="#fff" stroke="#2c3a4f" strokeWidth="2" /><circle r="22" fill="none" /></g>
    </>
  ),
  shield: (
    <>
      <path d="M-24 0 0-24 24 0v24h-48Z" fill="#ffe7b0" stroke="#5134b8" strokeWidth="4" strokeLinejoin="round" />
      <path d="M-30 1 0-29 30 1" fill="none" stroke="#e5524a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <g className="ws-heart"><path d="M0 17C-17 5-10-8 0 1 10-8 17 5 0 17Z" fill="#ff4f93" /></g>
    </>
  ),
  medal: (
    <>
      {[-1, 1].map((s) => <g key={s} transform={`scale(${s} 1)`}>{[[-26, 16, 40], [-31, 1, 10], [-28, -15, -20]].map(([x, y, r]) => <ellipse key={y} cx={x} cy={y} rx="5" ry="10" fill="#3fae5a" transform={`rotate(${r} ${x} ${y})`} />)}</g>)}
      <g className="ws-heart"><path d={burst(5, 25, 11)} fill="#ffd23f" stroke="#a86a00" strokeWidth="3" strokeLinejoin="round" /></g>
    </>
  ),
  trophy: (
    <>
      <path d="M-18-10h36q0 26-18 28-18-2-18-28Z" fill="#ffd23f" stroke="#8a5200" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M-18-6q-16 0-10 12 4 7 13 6M18-6q16 0 10 12-4 7-13 6" fill="none" stroke="#8a5200" strokeWidth="3.5" />
      <path d="M-5 18h10v7H-5ZM-14 25h28v7h-28Z" fill="#ffb21f" stroke="#8a5200" strokeWidth="3" />
      <g className="ws-hover"><path d="M-15-16-18-32-8-25 0-36 8-25 18-32 15-16Z" fill="#ff5f8f" stroke="#8a1f45" strokeWidth="3" strokeLinejoin="round" /></g>
    </>
  ),
  star: <path d={burst(5, 28, 12)} fill="#ffd23f" stroke="#a86a00" strokeWidth="3" />,
};

export default function BadgeMedal({ icon }: { icon: string }) {
  const key = icon in FRAMES ? icon : 'star';
  const [light, dark] = MEDAL_COLORS[key];
  return (
    <svg className="world-scene medal-art" viewBox="0 0 160 176" aria-hidden="true" focusable="false">
      <path d="M38 0h34l22 62-30 14Z" fill="#ff5f6d" stroke="#3a2f66" strokeWidth="3" strokeLinejoin="round" />
      <path d="M122 0H88L66 62l30 14Z" fill="#5a9bff" stroke="#3a2f66" strokeWidth="3" strokeLinejoin="round" />
      <g transform="translate(80 104)">
        <path d={FRAMES[key]} fill={light} stroke={dark} strokeWidth="6" strokeLinejoin="round" />
        <circle r="41" fill="#fffaf0" stroke={dark} strokeWidth="4" />
        {EMBLEMS[key]}
        <path d="M-32-12Q-26-32-6-37" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".8" />
      </g>
      {[[26, 74, 0], [138, 88, -0.7], [118, 158, -1.3]].map(([x, y, d]) => <g key={x} transform={`translate(${x} ${y})`}><path className="ws-twinkle" style={{ animationDelay: `${d}s` }} d={burst(4, 11, 3.5)} fill="#fff" /></g>)}
    </svg>
  );
}
