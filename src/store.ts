import { useSyncExternalStore } from 'react';
import type { Focus, Level } from './data/combos';
import type { Pace } from './session/plan';

export interface SessionLog {
  id: string;
  /** Start time in milliseconds. */
  at: number;
  title: string;
  lessonId?: string;
  rounds: number;
  workSec: number;
  moves: Record<string, number>;
}

export interface TrainSettings {
  rounds: number;
  workSec: number;
  restSec: number;
  pace: Pace;
  level: Level;
  focus: Focus;
  warmup: boolean;
}

export interface Settings {
  stance: 'orthodox' | 'southpaw';
  calls: 'names' | 'numbers';
  voice: boolean;
  sounds: boolean;
  train: TrainSettings;
}

export interface Data {
  version: 1;
  settings: Settings;
  sessions: SessionLog[];
  /** Lesson id to the time it was finished. */
  lessons: Record<string, number>;
}

// Every GitHub Pages site of one account shares storage, hence the prefix.
const KEY = 'kicklab:data';

export const defaults: Data = {
  version: 1,
  settings: {
    stance: 'orthodox',
    calls: 'names',
    voice: true,
    sounds: true,
    train: { rounds: 3, workSec: 120, restSec: 60, pace: 'slow', level: 1, focus: 'strikes', warmup: true },
  },
  sessions: [],
  lessons: {},
};

const isObject = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);
const isCount = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;

const oneOf = <T,>(x: unknown, options: readonly T[], fallback: T): T =>
  options.includes(x as T) ? (x as T) : fallback;
const within = (x: unknown, min: number, max: number, fallback: number) =>
  isCount(x) && x >= min && x <= max ? x : fallback;

const counts = (x: unknown): Record<string, number> =>
  isObject(x) ? Object.fromEntries(Object.entries(x).filter((e): e is [string, number] => isCount(e[1]))) : {};

/** Reads saved or imported data, dropping anything that does not fit. Null if it is not ours. */
export function parse(raw: string): Data | null {
  let x: unknown;
  try {
    x = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObject(x) || x.version !== 1 || !Array.isArray(x.sessions)) return null;
  const s = isObject(x.settings) ? x.settings : {};
  const t = isObject(s.train) ? s.train : {};
  const d = defaults.settings;
  return {
    version: 1,
    settings: {
      stance: oneOf(s.stance, ['orthodox', 'southpaw'] as const, d.stance),
      calls: oneOf(s.calls, ['names', 'numbers'] as const, d.calls),
      voice: oneOf(s.voice, [true, false], d.voice),
      sounds: oneOf(s.sounds, [true, false], d.sounds),
      train: {
        rounds: within(t.rounds, 1, 12, d.train.rounds),
        workSec: within(t.workSec, 30, 300, d.train.workSec),
        restSec: within(t.restSec, 15, 120, d.train.restSec),
        pace: oneOf(t.pace, ['slow', 'steady', 'fast'] as const, d.train.pace),
        level: oneOf(t.level, [1, 2, 3] as const, d.train.level),
        focus: oneOf(t.focus, ['punches', 'strikes', 'all'] as const, d.train.focus),
        warmup: oneOf(t.warmup, [true, false], d.train.warmup),
      },
    },
    sessions: x.sessions.flatMap((e): SessionLog[] =>
      isObject(e) && typeof e.id === 'string' && isCount(e.at) && typeof e.title === 'string' &&
      isCount(e.rounds) && isCount(e.workSec)
        ? [{
            id: e.id, at: e.at, title: e.title, rounds: e.rounds, workSec: e.workSec, moves: counts(e.moves),
            ...(typeof e.lessonId === 'string' ? { lessonId: e.lessonId } : {}),
          }]
        : [],
    ),
    lessons: counts(x.lessons),
  };
}

function load(): Data {
  try {
    return parse(localStorage.getItem(KEY) ?? '') ?? defaults;
  } catch {
    return defaults;
  }
}

let data = load();
let saved = true;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export function update(change: (d: Data) => Data) {
  data = change(data);
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    saved = true;
  } catch {
    saved = false;
  }
  notify();
}

if (typeof window !== 'undefined') {
  // Keeps two open tabs in step, so one does not overwrite the other.
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return;
    data = load();
    notify();
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const useData = () => useSyncExternalStore(subscribe, () => data);
/** False when the browser refused to store the last change. */
export const useSaved = () => useSyncExternalStore(subscribe, () => saved);

export const setSettings = (s: Partial<Settings>) =>
  update((d) => ({ ...d, settings: { ...d.settings, ...s } }));

export const setTrain = (t: Partial<TrainSettings>) =>
  update((d) => ({ ...d, settings: { ...d.settings, train: { ...d.settings.train, ...t } } }));

export const logSession = (s: SessionLog, lessonDone?: string) =>
  update((d) => ({
    ...d,
    sessions: [...d.sessions, s],
    lessons: lessonDone ? { ...d.lessons, [lessonDone]: d.lessons[lessonDone] ?? s.at } : d.lessons,
  }));

export const removeSession = (id: string) =>
  update((d) => ({ ...d, sessions: d.sessions.filter((s) => s.id !== id) }));

export const setLessonDone = (id: string, done: boolean) =>
  update((d) => {
    const lessons = { ...d.lessons };
    if (done) lessons[id] = Date.now();
    else delete lessons[id];
    return { ...d, lessons };
  });

export const exportData = () => JSON.stringify(data, null, 2);
