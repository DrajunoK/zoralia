import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { THEMES, themeBySlug } from '../lib/themes';
import type { Child } from '../lib/types';
import { useChildren, useFamilyCtx, useWallets } from '../state/family';
import { useLock } from '../state/lock';
import InstallButton from '../ui/InstallButton';
import IntroVideoButton from '../ui/IntroVideo';
import { Avatar, Coins, Steps } from '../ui/kit';
import PinPad from '../ui/PinPad';
import WorldScene from '../ui/WorldScene';

type Asking = { kind: 'child'; child: Child } | { kind: 'parent' } | null;

/** Durée du plongeon dans l'univers choisi avant de changer d'écran. */
const DIVE_MS = 420;

/** Le nom de la famille, lettre par lettre pour la petite ola d'arrivée (lu d'un bloc par les lecteurs d'écran). */
function Title({ text }: { text: string }) {
  let n = 0;
  return (
    <h1 className="home-title" aria-label={text}>
      {text.split(/\s+/).map((word, w) => (
        <span key={w} className="word" aria-hidden="true">{[...word].map((letter) => <span key={n} style={{ '--n': n++ } as CSSProperties}>{letter}</span>)}</span>
      ))}
    </h1>
  );
}

/** Les cinq univers en îles flottantes : en toucher une la fait sauter et donne son nom. */
function Isles() {
  const [picked, setPicked] = useState<{ slug: string; hop: number } | null>(null);
  const shown = picked ? themeBySlug(picked.slug) : null;
  return (
    <section className="isles" aria-label="Les cinq univers">
      <div className="isle-row">
        {THEMES.map((u, i) => (
          <button key={u.slug} type="button" className="isle" style={{ '--n': i } as CSSProperties} aria-label={u.name} aria-pressed={picked?.slug === u.slug}
            onClick={() => setPicked((p) => ({ slug: u.slug, hop: (p?.hop ?? 0) + 1 }))}>
            {/* la clé relance le saut à chaque toucher */}
            <span key={picked?.slug === u.slug ? picked.hop : 0} className={`isle-body ${picked?.slug === u.slug ? 'hop' : ''}`}>
              <span className="isle-top"><WorldScene slug={u.slug} /></span><span className="isle-rock" />
            </span>
          </button>
        ))}
      </div>
      <p className="isle-name" role="status">{shown ? <><b>{shown.heroEmoji} {shown.name}</b><span>{shown.tagline}</span></> : <b>Cinq univers à explorer</b>}</p>
    </section>
  );
}

export default function Profiles() {
  const { family, theme } = useFamilyCtx();
  const children = useChildren();
  const wallets = useWallets();
  const themes = useQuery({ queryKey: ['themes'], queryFn: api.themes, staleTime: Infinity });
  const nav = useNavigate();
  const lock = useLock();
  const [asking, setAsking] = useState<Asking>(null);
  const [diving, setDiving] = useState<string | null>(null);
  const timer = useRef(0);
  const kids = (children.data ?? []).filter((c) => c.is_active);

  // Revenir ici referme tout : l'enfant suivant (ou le parent) doit retaper son code.
  useEffect(() => { lock.closeAll(); return () => window.clearTimeout(timer.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function enter(c: Child) {
    lock.openChild(c.id);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { nav(`/enfant/${c.id}`); return; }
    setDiving(c.id);
    timer.current = window.setTimeout(() => nav(`/enfant/${c.id}`), DIVE_MS);
  }

  function pickChild(c: Child) {
    if (diving) return;
    if (!c.has_pin) { enter(c); return; }
    setAsking({ kind: 'child', child: c });
  }

  return (
    <div className="home">
      <div className="home-sky" aria-hidden="true">
        <i className="sun" /><i className="puff p1" /><i className="puff p2" /><i className="puff p3" />
        {Array.from({ length: 10 }, (_, i) => <i key={i} className="spark" style={{ '--n': i } as CSSProperties} />)}
      </div>
      <main className="home-in">
        <header className="home-head">
          <img src="/logo.svg" alt="Zoralia" className="home-logo" />
          <Title text={family.name} />
          <p>Qui part à l’aventure aujourd’hui ?</p>
        </header>

        <ul className="portals">
          {kids.map((c, i) => {
            const world = themeBySlug(themes.data?.find((t) => t.id === c.theme_id)?.slug ?? theme.slug);
            const w = wallets.data?.find((x) => x.child_id === c.id);
            return (
              <li key={c.id} style={{ '--n': i } as CSSProperties}>
                <button type="button" className={`portal ${diving === c.id ? 'diving' : ''}`} style={{ '--world': world.accent, '--world2': world.vars['--second'] } as CSSProperties} onClick={() => pickChild(c)}>
                  <span className="portal-arch">
                    <WorldScene slug={world.slug} />
                    <span className="portal-avatar"><Avatar avatar={c.avatar_key} color={c.color_key} size={92} /></span>
                  </span>
                  <span className="portal-plate">
                    <strong>{c.display_name}{c.has_pin && <span className="lock-ico" role="img" aria-label="protégé par un code"> 🔒</span>}</strong>
                    <span className="portal-world">{world.name}</span>
                    <span className="counters"><Steps n={w?.steps ?? 0} /><Coins n={w?.balance ?? 0} /></span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {!children.isLoading && kids.length === 0 && <p className="empty">Aucun enfant pour l’instant. Ajoute-en depuis l’espace parent.</p>}

        <Isles />

        <div className="home-actions">
          <button type="button" className="btn ghost parent-link" onClick={() => setAsking({ kind: 'parent' })}>🔑 Espace parent</button>
          <IntroVideoButton />
          <InstallButton />
        </div>
      </main>

      {asking?.kind === 'child' && (
        <PinPad
          title={`Code de ${asking.child.display_name}`}
          subtitle="Tape ton code à 4 chiffres"
          onCancel={() => setAsking(null)}
          onSubmit={async (pin) => {
            const ok = await api.verifyChildPin(asking.child.id, pin);
            if (ok) { setAsking(null); enter(asking.child); }
            return ok;
          }}
        />
      )}
      {asking?.kind === 'parent' && (
        <PinPad
          title="Espace parent"
          subtitle="Tape le code parent"
          onCancel={() => setAsking(null)}
          onSubmit={async (pin) => {
            const ok = await api.verifyParentPin(family.id, pin);
            if (ok) { lock.openParent(); nav('/parent'); }
            return ok;
          }}
        />
      )}
    </div>
  );
}
