import { describe, expect, it } from 'vitest';
import { COMBOS, pool, type Focus, type Level } from '../data/combos';
import { LESSONS } from '../data/lessons';
import { move } from '../data/moves';
import { buildPlan, callAt, clock, cuesBetween, segmentAt, tally, totalMinutes, WARMUP, type SessionConfig } from './plan';

const base: SessionConfig = {
  title: 'Test', rounds: 3, workSec: 120, restSec: 60, pace: 'steady', warmup: false,
  combos: [['jab'], ['jab', 'cross'], ['jab', 'cross', 'lead-hook']],
};

describe('plan', () => {
  it('lays out ready, rounds and rests, with no rest after the last round', () => {
    const p = buildPlan(base);
    expect(p.segments.map((s) => s.kind)).toEqual(['ready', 'work', 'rest', 'work', 'rest', 'work']);
    expect(p.total).toBe((10 + 3 * 120 + 2 * 60) * 1000);
    p.segments.forEach((s, i) => expect(s.start).toBe(i ? p.segments[i - 1].end : 0));
  });

  it('adds the warm-up in front', () => {
    const p = buildPlan({ ...base, warmup: true });
    expect(p.segments.filter((s) => s.kind === 'warmup')).toHaveLength(WARMUP.length);
    expect(p.total).toBe(buildPlan(base).total + 180_000);
  });

  it('keeps every call inside its round and never overlaps or repeats', () => {
    for (const pace of ['slow', 'steady', 'fast'] as const) {
      const p = buildPlan({ ...base, pace });
      expect(p.calls.length).toBeGreaterThan(30);
      p.calls.forEach((c, i) => {
        const s = segmentAt(p, c.start);
        expect(s.kind).toBe('work');
        expect(c.end).toBeLessThan(s.end);
        if (i) {
          expect(c.start).toBeGreaterThan(p.calls[i - 1].end);
          expect(c.moves).not.toBe(p.calls[i - 1].moves);
        }
      });
    }
  });

  it('copes with a single combination', () => {
    expect(buildPlan({ ...base, combos: [['jab']] }).calls.length).toBeGreaterThan(5);
  });

  it('fires every cue exactly once however uneven the ticks are', () => {
    const p = buildPlan(base);
    const seen = [];
    let t = -1;
    while (t < p.total) {
      const next = Math.min(p.total, t + 1 + Math.random() * 900);
      seen.push(...cuesBetween(p, t, next));
      t = next;
    }
    expect(seen).toEqual(p.cues);
    expect(seen.at(-1)?.kind).toBe('finish');
  });

  it('does not show the last call of a round during the rest', () => {
    const p = buildPlan(base);
    const rest = p.segments.find((s) => s.kind === 'rest')!;
    expect(callAt(p, rest.start + 1)).toBeUndefined();
  });
});

describe('tally', () => {
  it('leaves out skipped rounds', () => {
    const p = buildPlan(base);
    const t = tally(p, [10_000, 120_000, 60_000, 5_000, 60_000, 118_000], p.calls.slice(0, 2));
    expect(t.rounds).toBe(2);
    expect(t.workSec).toBe(243);
    const count = p.calls[0].moves.length + p.calls[1].moves.length;
    expect(Object.values(t.moves).reduce((a, b) => a + b)).toBe(count);
  });
});

describe('content', () => {
  it('only uses moves that exist', () => {
    for (const c of COMBOS) c.moves.forEach(move);
    for (const l of LESSONS) [...l.moves, ...l.drill.combos.flat()].forEach(move);
  });

  it('never drills a move before its lesson has taught it', () => {
    const taught = new Set<string>();
    for (const l of LESSONS) {
      l.moves.forEach((m) => taught.add(m));
      for (const m of l.drill.combos.flat()) expect(taught, `${m} in ${l.id}`).toContain(m);
    }
  });

  it('has enough variety for every setting', () => {
    for (const level of [1, 2, 3] as Level[]) {
      for (const focus of ['punches', 'strikes', 'all'] as Focus[]) {
        expect(pool(level, focus).length, `${level} ${focus}`).toBeGreaterThanOrEqual(4);
      }
    }
    expect(pool(1, 'punches').flat().every((m) => move(m).group === 'punch')).toBe(true);
  });
});

it('writes times the way a round timer does', () => {
  expect([120_000, 59_001, 9_200, 0, -5].map(clock)).toEqual(['2:00', '1:00', '0:10', '0:00', '0:00']);
  expect(totalMinutes(base)).toBe(8);
});
