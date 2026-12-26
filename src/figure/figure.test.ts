import { describe, expect, it } from 'vitest';
import { MOVES } from '../data/moves';
import { CLIPS, clipMs, poseAt } from './clips';
import { bend, GUARD, solve, type V3 } from './rig';

const gap = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('limbs', () => {
  it('keep their length, even when the target is out of reach', () => {
    for (const target of [[20, 0, 0], [500, 40, 3], [1, 0, 0]] as V3[]) {
      const [mid, end] = bend([0, 0, 0], target, 44, 43, [0, 1, 0]);
      expect(gap([0, 0, 0], mid)).toBeCloseTo(44, 3);
      expect(gap(mid, end)).toBeCloseTo(43, 3);
    }
  });
});

describe.each(MOVES)('$name', (m) => {
  const clip = CLIPS[m.id];

  it('has an animation for every written step', () => {
    const steps = new Set(clip.frames.map((f) => f.step));
    expect([...steps].sort()).toEqual(m.steps.map((_, i) => i));
    expect(clip.frames[clip.key]).toBeDefined();
  });

  it('ends where it began, so it can loop and be chained', () => {
    const a = solve(clip.start);
    const b = solve(poseAt(clip, clipMs(clip)).pose);
    for (const k of Object.keys(a) as (keyof typeof a)[]) expect(gap(a[k], b[k])).toBeLessThan(0.01);
    if (m.id !== 'stance') expect(clip.start).toEqual(GUARD);
  });

  it('never bends into the floor or jumps between moments', () => {
    let last = solve(clip.start);
    for (let t = 0; t <= clipMs(clip); t += 5) {
      const s = solve(poseAt(clip, t).pose);
      for (const k of ['kneeL', 'kneeR', 'ankleL', 'ankleR', 'handL', 'handR'] as const) {
        expect(s[k][1], `${k} at ${t} ms`).toBeGreaterThan(4);
        expect(gap(s[k], last[k]), `${k} at ${t} ms`).toBeLessThan(16);
      }
      last = s;
    }
  });
});
