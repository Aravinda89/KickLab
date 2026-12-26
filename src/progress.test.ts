import { describe, expect, it } from 'vitest';
import { calendar, moveTotals, weekStreak } from './progress';
import { defaults, parse, type SessionLog } from './store';

const on = (y: number, m: number, d: number, extra: Partial<SessionLog> = {}): SessionLog => ({
  id: `${y}-${m}-${d}`, at: new Date(y, m - 1, d, 19).getTime(), title: 'Test', rounds: 3, workSec: 360, moves: { jab: 2 }, ...extra,
});
// A Wednesday.
const now = new Date(2026, 3, 1, 12).getTime();

describe('week streak', () => {
  it('counts weeks in a row, across a clock change', () => {
    expect(weekStreak([on(2026, 3, 31), on(2026, 3, 25), on(2026, 3, 16)], now)).toBe(3);
  });
  it('is not broken by a week that is still going', () => {
    expect(weekStreak([on(2026, 3, 29), on(2026, 3, 18)], now)).toBe(2);
  });
  it('is broken by a missed week', () => {
    expect(weekStreak([on(2026, 3, 30), on(2026, 3, 18)], now)).toBe(1);
    expect(weekStreak([on(2026, 3, 18)], now)).toBe(0);
    expect(weekStreak([], now)).toBe(0);
  });
});

describe('calendar', () => {
  const days = calendar([on(2026, 3, 31), on(2026, 3, 31, { id: 'b', workSec: 120 })], now, 5);
  it('covers whole weeks, Monday first, each day once', () => {
    expect(days).toHaveLength(35);
    expect(days[0].date.getDay()).toBe(1);
    expect(new Set(days.map((d) => d.date.toDateString())).size).toBe(35);
  });
  it('adds up the sessions of a day and marks the days to come', () => {
    expect(days.find((d) => d.sessions)).toMatchObject({ minutes: 8, sessions: 2 });
    expect(days.filter((d) => d.future)).toHaveLength(4);
  });
});

it('adds up moves', () => {
  expect(moveTotals([on(2026, 3, 1), on(2026, 3, 2, { moves: { jab: 1, cross: 4 } })])).toEqual({ jab: 3, cross: 4 });
});

describe('reading saved data', () => {
  it('returns what was saved', () => {
    const data = { ...defaults, sessions: [on(2026, 3, 1, { lessonId: 'jab' })], lessons: { jab: 5 } };
    expect(parse(JSON.stringify(data))).toEqual(data);
  });
  it('refuses files that are not ours', () => {
    for (const raw of ['', 'nope', 'null', '[]', '{}', '{"version":2,"sessions":[]}']) expect(parse(raw)).toBeNull();
  });
  it('drops broken parts and keeps the rest', () => {
    const got = parse(JSON.stringify({
      version: 1,
      settings: { stance: 'sideways', voice: false, train: { rounds: 9999, pace: 'fast' } },
      sessions: [on(2026, 3, 1), { id: 1 }, null, on(2026, 3, 2, { moves: { jab: 'x' } as never })],
      lessons: 'x',
    }))!;
    expect(got.settings).toEqual({
      ...defaults.settings, voice: false, train: { ...defaults.settings.train, pace: 'fast' },
    });
    expect(got.sessions.map((s) => s.moves)).toEqual([{ jab: 2 }, {}]);
    expect(got.lessons).toEqual({});
  });
});
