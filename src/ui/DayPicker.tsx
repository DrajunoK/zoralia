import { dayLabel, shiftDay } from '../lib/pending';

/** Les 7 derniers jours, aujourd'hui en premier : la période pendant laquelle une mission peut être notée. */
export default function DayPicker({ today, value, onChange }: { today: string; value: string; onChange: (day: string) => void }) {
  return (
    <div className="daypick" role="group" aria-label="Jour">
      {Array.from({ length: 7 }, (_, i) => shiftDay(today, -i)).map((d) => (
        <button key={d} type="button" className={d === value ? 'on' : ''} aria-pressed={d === value} onClick={() => onChange(d)}>{dayLabel(d, today)}</button>
      ))}
    </div>
  );
}
