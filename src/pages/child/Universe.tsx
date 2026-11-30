import { useQuery } from '@tanstack/react-query';
import type { CSSProperties } from 'react';
import { api } from '../../lib/api';
import { THEMES } from '../../lib/themes';
import { useChild } from '../../state/child';
import { useAction, useFamilyCtx } from '../../state/family';
import { Card } from '../../ui/kit';
import PageTitle from '../../ui/PageTitle';
import WorldScene from '../../ui/WorldScene';

/** L'enfant choisit son univers : seuls les couleurs, le décor et les noms des territoires changent. */
export default function Universe() {
  const { theme } = useFamilyCtx();
  const { child } = useChild();
  const themes = useQuery({ queryKey: ['themes'], queryFn: api.themes, staleTime: Infinity });
  const save = useAction(api.updateChild, 'Ton univers a changé ✨');
  if (!child) return null;

  return (
    <>
      <PageTitle icon="🎨">Mon univers</PageTitle>
      <Card>
        <p className="muted">Choisis ton monde préféré. Tes pas, tes pépites et tes badges ne changent pas.</p>
        <div className="doors">
          {THEMES.map((u, i) => {
            const row = themes.data?.find((t) => t.slug === u.slug);
            const on = theme.slug === u.slug;
            return (
              <button key={u.slug} type="button" className={`door ${on ? 'on' : ''}`} style={{ '--c': u.accent, '--floor': u.ground, '--n': i } as CSSProperties} aria-pressed={on} disabled={save.pending || !row}
                onClick={() => row && !on && save.run(child.id, { theme_id: row.id })}>
                <span className="door-view"><WorldScene slug={u.slug} /></span>
                <span className="door-plate"><strong>{u.name}</strong><small>{on ? 'Mon univers actuel ✨' : u.tagline}</small></span>
              </button>
            );
          })}
        </div>
      </Card>
    </>
  );
}
