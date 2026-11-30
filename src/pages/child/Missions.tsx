import { useState } from 'react';
import { tally } from '../../lib/board';
import { useBoard, useChild } from '../../state/child';
import { useFamilyCtx } from '../../state/family';
import DayPicker from '../../ui/DayPicker';
import MissionBoard from './MissionBoard';
import WeeklyBlock from './WeeklyBlock';
import PageTitle from '../../ui/PageTitle';

export default function Missions() {
  const { today } = useFamilyCtx();
  const { child } = useChild();
  const board = useBoard(child?.id);
  const [picked, setPicked] = useState<string | null>(null);
  if (!child) return null;
  const day = picked ?? today;
  const n = tally(board.day(day));
  return (
    <>
      <PageTitle icon="⚔️">Mes missions</PageTitle>
      <DayPicker today={today} value={day} onChange={(d) => setPicked(d === today ? null : d)} />
      <p className="tally" role="status"><span className="mark ok">✅ {n.ok} réussie{n.ok > 1 ? 's' : ''}</span><span className="mark ko">❌ {n.ko} pas réussie{n.ko > 1 ? 's' : ''}</span><span className="mark open">{n.open} pas notée{n.open > 1 ? 's' : ''}</span></p>
      <MissionBoard childId={child.id} day={day} />
      <WeeklyBlock childId={child.id} />
    </>
  );
}
