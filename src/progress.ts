import type { SessionLog } from './store';

const startOfDay = (ms: number) => {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

/** Monday of the week, moved by a number of days. Date handles clock changes. */
const monday = (ms: number, addDays = 0) => {
  const d = startOfDay(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7) + addDays);
};

export interface Day {
  date: Date;
  minutes: number;
  sessions: number;
  future: boolean;
}

/** Whole weeks, Monday first, ending with the current one. */
export function calendar(sessions: SessionLog[], now: number, weeks: number): Day[] {
  const today = startOfDay(now).getTime();
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const date = monday(now, i - (weeks - 1) * 7);
    const own = sessions.filter((s) => startOfDay(s.at).getTime() === date.getTime());
    return {
      date,
      minutes: Math.round(own.reduce((t, s) => t + s.workSec, 0) / 60),
      sessions: own.length,
      future: date.getTime() > today,
    };
  });
}

/**
 * Weeks in a row with at least one session. A week that has not had one yet
 * does not break the run until it is over.
 */
export function weekStreak(sessions: SessionLog[], now: number): number {
  const trained = new Set(sessions.map((s) => monday(s.at).getTime()));
  let offset = trained.has(monday(now).getTime()) ? 0 : -7;
  let count = 0;
  while (trained.has(monday(now, offset).getTime())) {
    count++;
    offset -= 7;
  }
  return count;
}

export function moveTotals(sessions: SessionLog[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of sessions) for (const [id, n] of Object.entries(s.moves)) out[id] = (out[id] ?? 0) + n;
  return out;
}
