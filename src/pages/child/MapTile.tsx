import { chestSegment, MAP_CELLS } from '../../lib/game';
import { useChild } from '../../state/child';
import { useFamilyCtx } from '../../state/family';
import { Avatar, Gauge, Nugget } from '../../ui/kit';
import PlayTile from '../../ui/PlayTile';
import WorldScene from '../../ui/WorldScene';

/** Tuile de la carte : l'univers de l'enfant, sa case et la distance jusqu'au prochain coffre. */
export default function MapTile() {
  const { theme } = useFamilyCtx();
  const { child, steps, cell, territory, chest } = useChild();
  if (!child) return null;
  const segment = chestSegment(steps);
  return (
    <PlayTile to="carte" n={2} accent={theme.accent} title="Ma carte"
      art={<><WorldScene slug={theme.slug} align="xMidYMid" /><span className="portal-avatar"><Avatar avatar={child.avatar_key} color={child.color_key} size={54} /></span></>}>
      <small>Case <b>{cell}</b> sur {MAP_CELLS}</small>
      <small>{theme.territories[territory]}</small>
      {chest && segment ? (
        <>
          <small>Coffre dans <b>{chest.missing} pas</b> : +{chest.value} <Nugget /></small>
          <Gauge value={segment.done} max={segment.size} label={`Prochain coffre dans ${chest.missing} pas`} />
        </>
      ) : <small>Tous les coffres sont ouverts, bravo !</small>}
    </PlayTile>
  );
}
