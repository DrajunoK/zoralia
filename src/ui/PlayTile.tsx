import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  to: string;
  /** Couleur du cadre. */
  accent: string;
  title: string;
  /** Dessin animé dans l'arche. */
  art: ReactNode;
  /** `ready` : à jouer maintenant (l'arche s'agite) ; `rest` : rien à faire pour l'instant. */
  state?: 'ready' | 'rest';
  /** Bouton affiché quand la tuile est prête. */
  cta?: string;
  /** Rang d'apparition, pour décaler les entrées. */
  n: number;
  children: ReactNode;
}

/** Une petite porte en arche, comme sur l'accueil de la famille : un dessin vivant et ce qu'il faut savoir dessous. */
export default function PlayTile({ to, accent, title, art, state, cta, n, children }: Props) {
  return (
    <Link to={to} className={`play ${state ?? ''}`} style={{ '--accent': accent, '--n': n } as CSSProperties}>
      <span className="play-arch">{art}</span>
      <span className="play-plate">
        <strong>{title}</strong>
        {children}
        {state === 'ready' && cta && <span className="play-go">{cta}</span>}
      </span>
    </Link>
  );
}
