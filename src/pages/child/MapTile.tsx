import { chestSegment, MAP_CELLS } from '../../lib/game';
import { useChild } from '../../state/child';
import { useFamilyCtx } from '../../state/family';
import { Gauge, Nugget } from '../../ui/kit';
import MapArt from '../../ui/MapArt';
import PlayTile from '../../ui/PlayTile';

/** Tuile de la carte : la route dans l'univers de l'enfant, sa case et la distance jusqu'au prochain coffre. */
export default function MapTile() {
  const { theme } = useFamilyCtx();
  const { child, steps, cell, territory, chest } = useChild();
  if (!child) return null;
  const segment = chestSegment(steps);
  return (
    <PlayTile to="carte" n={2} accent={theme.accent} colors={[theme.sky[0], theme.ground]} title="Ma carte"
      art={<MapArt slug={theme.slug} territory={territory} avatar={child.avatar_key} color={child.color_key} progress={segment ? segment.done / segment.size : 1} />}>
      <small>Case <b>{cell}</b> sur {MAP_CELLS}, {theme.territories[territory]}</small>
      {chest && segment ? (
        <>
          <small>Coffre dans <b>{chest.missing} pas</b> : +{chest.value} <Nugget /></small>
          <Gauge value={segment.done} max={segment.size} label={`Prochain coffre dans ${chest.missing} pas`} />
        </>
      ) : <small>Tous les coffres sont ouverts, bravo !</small>}
    </PlayTile>
  );
}
