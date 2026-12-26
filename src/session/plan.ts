/**
 * Turns session settings into a fixed timeline. The screen only has to know how
 * much time has passed; what to show, say and ring all follows from that.
 */

export type Pace = 'slow' | 'steady' | 'fast';

export interface SessionConfig {
  title: string;
  lessonId?: string;
  rounds: number;
  workSec: number;
  restSec: number;
  pace: Pace;
  combos: string[][];
  warmup: boolean;
  /** Reminders shown during rest. */
  reminders?: string[];
}

export type SegmentKind = 'warmup' | 'ready' | 'work' | 'rest';

export interface Segment {
  kind: SegmentKind;
  start: number;
  end: number;
  /** 1-based round number for work, and the round that comes next for ready and rest. */
  round: number;
  label?: string;
  hint?: string;
}

export interface Call {
  start: number;
  end: number;
  moves: string[];
  /** Time given to each move. */
  slot: number;
}

export type Cue =
  | { at: number; kind: 'call'; call: Call }
  | { at: number; kind: 'say'; text: string }
  | { at: number; kind: 'round-start' | 'round-end' | 'warning' | 'tick' | 'finish' };

export interface Plan {
  segments: Segment[];
  calls: Call[];
  cues: Cue[];
  total: number;
}

export const PACES: Record<Pace, { slot: number; gap: number }> = {
  slow: { slot: 950, gap: 2800 },
  steady: { slot: 740, gap: 1900 },
  fast: { slot: 560, gap: 1100 },
};

export const READY_SEC = 10;

export const WARMUP: { label: string; hint: string; sec: number }[] = [
  { label: 'Bounce on the spot', hint: 'Light feet, loose shoulders.', sec: 30 },
  { label: 'Arm circles', hint: 'Small to large, then the other way.', sec: 30 },
  { label: 'Hip circles', hint: 'Hands on hips, change direction halfway.', sec: 30 },
  { label: 'Knee lifts', hint: 'Alternate sides and stand tall.', sec: 30 },
  { label: 'Leg swings', hint: 'Front to back. Hold a wall if you need it.', sec: 30 },
  { label: 'Easy shadowboxing', hint: 'Slow jabs and crosses at half effort.', sec: 30 },
];

const FIRST_CALL = 1500;
const QUIET_END = 1200;
const WARNING = 10_000;

/** Picks an item, avoiding the previous one when there is a choice. */
function pick<T>(items: T[], last: T | undefined, random: () => number): T {
  const options = items.length > 1 ? items.filter((x) => x !== last) : items;
  return options[Math.min(options.length - 1, Math.floor(random() * options.length))];
}

export function buildPlan(config: SessionConfig, random: () => number = Math.random): Plan {
  const segments: Segment[] = [];
  const calls: Call[] = [];
  const cues: Cue[] = [];
  let now = 0;

  const push = (kind: SegmentKind, sec: number, round: number, label?: string, hint?: string) => {
    const segment = { kind, start: now, end: now + sec * 1000, round, label, hint };
    segments.push(segment);
    now = segment.end;
    return segment;
  };
  const countIn = (end: number) => {
    for (const s of [3, 2, 1]) cues.push({ at: end - s * 1000, kind: 'tick' });
  };

  if (config.warmup) {
    for (const w of WARMUP) {
      const s = push('warmup', w.sec, 1, w.label, w.hint);
      cues.push({ at: s.start, kind: 'say', text: w.label });
    }
  }

  const ready = push('ready', READY_SEC, 1);
  cues.push({ at: ready.start, kind: 'say', text: 'Get ready' });
  countIn(ready.end);

  const { slot, gap } = PACES[config.pace];
  let last: string[] | undefined;
  for (let round = 1; round <= config.rounds; round++) {
    const work = push('work', config.workSec, round);
    cues.push({ at: work.start, kind: 'round-start' });
    if (config.workSec >= 30) cues.push({ at: work.end - WARNING, kind: 'warning' });

    let t = work.start + FIRST_CALL;
    while (config.combos.length) {
      const moves = pick(config.combos, last, random);
      const end = t + moves.length * slot;
      if (end > work.end - QUIET_END) break;
      const call = { start: t, end, moves, slot };
      calls.push(call);
      cues.push({ at: t, kind: 'call', call });
      last = moves;
      t = end + gap;
    }

    if (round < config.rounds) {
      cues.push({ at: work.end, kind: 'round-end' });
      const rest = push('rest', config.restSec, round + 1);
      countIn(rest.end);
    } else {
      cues.push({ at: work.end, kind: 'finish' });
    }
  }

  cues.sort((a, b) => a.at - b.at);
  return { segments, calls, cues, total: now };
}

export function segmentAt(plan: Plan, ms: number): Segment {
  return plan.segments.find((s) => ms < s.end) ?? plan.segments[plan.segments.length - 1];
}

/** The latest call that has started within the current segment. */
export function callAt(plan: Plan, ms: number): Call | undefined {
  const segment = segmentAt(plan, ms);
  let found: Call | undefined;
  for (const call of plan.calls) {
    if (call.start > ms) break;
    if (call.start >= segment.start) found = call;
  }
  return found;
}

/** Cues that fall in (from, to]. */
export const cuesBetween = (plan: Plan, from: number, to: number) =>
  plan.cues.filter((c) => c.at > from && c.at <= to);

export interface Tally {
  rounds: number;
  workSec: number;
  moves: Record<string, number>;
}

/**
 * Adds up what was really done. `worked` holds the milliseconds spent in each
 * segment, so skipped rounds do not count. A round counts from 80 percent.
 */
export function tally(plan: Plan, worked: number[], called: Call[]): Tally {
  let rounds = 0;
  let ms = 0;
  plan.segments.forEach((s, i) => {
    if (s.kind !== 'work') return;
    const done = worked[i] ?? 0;
    ms += done;
    if (done >= (s.end - s.start) * 0.8) rounds++;
  });
  const moves: Record<string, number> = {};
  for (const call of called) for (const m of call.moves) moves[m] = (moves[m] ?? 0) + 1;
  return { rounds, workSec: Math.round(ms / 1000), moves };
}

export const totalMinutes = (c: Pick<SessionConfig, 'rounds' | 'workSec' | 'restSec' | 'warmup'>) => {
  const warm = c.warmup ? WARMUP.reduce((t, w) => t + w.sec, 0) : 0;
  return Math.max(1, Math.round((warm + READY_SEC + c.rounds * c.workSec + (c.rounds - 1) * c.restSec) / 60));
};

export const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
