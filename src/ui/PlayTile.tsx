import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  to: string;
  /** Couleur du cadre. */
  accent: string;
  /** Couleurs du fond : le haut du dessin, puis le sol qui se prolonge sous la plaque. */
  colors: [string, string];
  title: string;
  /** Dessin animé, entier quelle que soit la largeur de la tuile. */
  art: ReactNode;
  /** `ready` : à jouer maintenant (la porte s'agite) ; `rest` : rien à faire pour l'instant. */
  state?: 'ready' | 'rest';
  /** Bouton affiché quand la tuile est prête. */
  cta?: string;
  /** Rang d'apparition, pour décaler les entrées. */
  n: number;
  children: ReactNode;
}

/** Une porte comme sur l'accueil de la famille : un dessin vivant et, dedans, la plaque qui dit où on en est. */
export default function PlayTile({ to, accent, colors, title, art, state, cta, n, children }: Props) {
  return (
    <Link to={to} className={`play ${state ?? ''}`} style={{ '--accent': accent, '--top': colors[0], '--floor': colors[1], '--n': n } as CSSProperties}>
      <span className="play-door">
        <span className="play-art">{art}</span>
        <span className="play-plate">
          <strong>{title}</strong>
          {children}
          {state === 'ready' && cta && <span className="play-go">{cta}</span>}
        </span>
      </span>
    </Link>
  );
}
