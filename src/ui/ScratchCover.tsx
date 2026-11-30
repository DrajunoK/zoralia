import { useEffect, useRef } from 'react';

/** La pellicule argentée posée sur une case : on la gratte au doigt ou à la souris ; découverte à moitié, elle s'efface. */
export default function ScratchCover({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cleared = useRef(new Set<number>());
  const down = useRef(false);
  const done = useRef(false);

  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, '#b9bfcc'); grad.addColorStop(0.5, '#eef0f5'); grad.addColorStop(1, '#a8aebd');
    g.fillStyle = grad; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#4a4266'; g.font = 'bold 34px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Gratte !', c.width / 2, c.height / 2);
  }, []);

  function scratch(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!down.current || done.current) return;
    const c = ref.current!, box = c.getBoundingClientRect(), g = c.getContext('2d')!;
    const x = ((e.clientX - box.left) / box.width) * c.width, y = ((e.clientY - box.top) / box.height) * c.height, r = 28;
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    // surface découverte, suivie sur une grille de 8 × 8
    for (let i = 0; i < 64; i++) {
      const px = ((i % 8) + 0.5) * (c.width / 8), py = (Math.floor(i / 8) + 0.5) * (c.height / 8);
      if (Math.hypot(px - x, py - y) < r) cleared.current.add(i);
    }
    if (cleared.current.size >= 32) { done.current = true; onDone(); }
  }

  return (
    <canvas ref={ref} width={240} height={200} className="scratch-cover" aria-label="Gratte pour découvrir ton gain"
      onPointerDown={(e) => { down.current = true; e.currentTarget.setPointerCapture(e.pointerId); scratch(e); }}
      onPointerMove={scratch} onPointerUp={() => { down.current = false; }} onPointerCancel={() => { down.current = false; }} />
  );
}
