import { useEffect, useId, useState, type ReactNode } from 'react';
import { move } from './data/moves';
import { setSettings, useData, type Settings } from './store';

interface ChoiceProps<T extends string | number> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  note?: ReactNode;
}

/** A row of options where exactly one is chosen. */
export function Choice<T extends string | number>({ label, value, options, onChange, note }: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div className="choice-row">
        {options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      {note && <p className="note">{note}</p>}
    </fieldset>
  );
}

export function Toggle({ label, note, checked, onChange }: {
  label: string; note?: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <label className="toggle">
      <span>
        {label}
        {note && <small>{note}</small>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export function StanceChoice() {
  const { settings } = useData();
  return (
    <Choice
      label="Your stance"
      value={settings.stance}
      onChange={(stance) => setSettings({ stance })}
      options={[
        { value: 'orthodox', label: 'Right-handed' },
        { value: 'southpaw', label: 'Left-handed' },
      ]}
      note={
        settings.stance === 'orthodox'
          ? 'Orthodox: left foot and left hand lead, right side at the rear.'
          : 'Southpaw: right foot and right hand lead, left side at the rear.'
      }
    />
  );
}

export function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const onChange = () => setReduced(m.matches);
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** How one move is written on screen: its name, or its gym number. */
export function moveLabel(id: string, calls: Settings['calls']) {
  const m = move(id);
  return calls === 'numbers' && m.number ? String(m.number) : capital(m.call);
}

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];

export function spoken(moves: string[], calls: Settings['calls']) {
  return moves
    .map((id) => {
      const m = move(id);
      return calls === 'numbers' && m.number ? NUMBER_WORDS[m.number] : m.call;
    })
    .join(', ');
}

/** "Jab, cross, low kick" */
export function comboText(moves: string[], calls: Settings['calls']) {
  return moves
    .map((id, i) => {
      const text = moveLabel(id, calls);
      return i ? text.toLowerCase() : text;
    })
    .join(', ');
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function duration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (!m) return `${s} sec`;
  return s ? `${m} min ${s} sec` : `${m} min`;
}
