import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { findLesson, LESSONS } from '../data/lessons';
import { move } from '../data/moves';
import { CLIPS, clipMs, idlePose, poseAt, type Limb } from '../figure/clips';
import { Figure } from '../figure/Figure';
import type { Pose } from '../figure/rig';
import { go } from '../router';
import { logSession, useData } from '../store';
import { duration, moveLabel, plural, spoken, useReducedMotion } from '../ui';
import { hush, say, sounds } from './audio';
import { buildPlan, callAt, clock, cuesBetween, segmentAt, tally, type Call, type Plan, type SegmentKind, type SessionConfig, type Tally } from './plan';

const PHASE: Record<SegmentKind, string> = {
  warmup: 'Loosen up',
  ready: 'Get ready',
  work: 'Work',
  rest: 'Rest',
};
const NONE: Limb[] = [];
/** After a gap this long the device was asleep, so the time is not counted. */
const MAX_STEP = 2000;

function fighter(plan: Plan, ms: number, still: boolean): { pose: Pose; limbs: Limb[]; index: number } {
  const call = callAt(plan, ms);
  if (call && ms < call.end) {
    const index = Math.min(call.moves.length - 1, Math.floor((ms - call.start) / call.slot));
    const clip = CLIPS[call.moves[index]];
    const share = still ? 0 : ((ms - call.start) % call.slot) / call.slot;
    const pose = still ? clip.frames[clip.key].pose : poseAt(clip, share * clipMs(clip)).pose;
    return { pose, limbs: clip.limbs, index };
  }
  return { pose: idlePose(still ? 0 : ms), limbs: NONE, index: -1 };
}

export function SessionScreen({ config }: { config: SessionConfig }) {
  const { settings } = useData();
  const reduced = useReducedMotion();
  const [plan] = useState(() => buildPlan(config));
  const [ms, setMs] = useState(0);
  const [paused, setPaused] = useState(false);
  const [result, setResult] = useState<(Tally & { lessonDone: boolean }) | null>(null);

  const clockRef = useRef({
    ms: 0,
    fired: -1,
    worked: [] as number[],
    called: [] as Call[],
    startedAt: Date.now(),
    saved: false,
  });
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const save = useCallback(() => {
    const c = clockRef.current;
    const done = tally(plan, c.worked, c.called);
    const lessonDone = Boolean(config.lessonId) && done.rounds === config.rounds;
    if (!c.saved && done.rounds > 0) {
      c.saved = true;
      logSession(
        {
          id: `${c.startedAt}-${Math.random().toString(36).slice(2, 8)}`,
          at: c.startedAt,
          title: config.title,
          rounds: done.rounds,
          workSec: done.workSec,
          moves: done.moves,
          ...(config.lessonId ? { lessonId: config.lessonId } : {}),
        },
        lessonDone ? config.lessonId : undefined,
      );
    }
    return { ...done, lessonDone };
  }, [plan, config]);

  const finish = useCallback(() => setResult(save()), [save]);

  // Leaving with the back button still keeps the rounds that were done.
  useEffect(() => () => { save(); hush(); }, [save]);

  const running = !paused && !result;

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let frame = 0;
    let over = false;
    const tick = () => {
      if (over) return;
      const now = performance.now();
      const step = Math.min(now - last, MAX_STEP);
      last = now;
      const c = clockRef.current;
      const index = plan.segments.indexOf(segmentAt(plan, c.ms));
      c.worked[index] = (c.worked[index] ?? 0) + step;
      c.ms = Math.min(plan.total, c.ms + step);

      const { sounds: bells, voice, calls } = settingsRef.current;
      for (const cue of cuesBetween(plan, c.fired, c.ms)) {
        if (cue.kind === 'call') {
          c.called.push(cue.call);
          if (voice) say(spoken(cue.call.moves, calls), config.pace === 'fast' ? 1.25 : 1.05);
        } else if (cue.kind === 'say') {
          if (voice) say(cue.text);
        } else if (bells) {
          if (cue.kind === 'round-start') sounds.roundStart();
          else if (cue.kind === 'round-end') sounds.roundEnd();
          else if (cue.kind === 'finish') sounds.finish();
          else sounds[cue.kind]();
        }
      }
      c.fired = c.ms;
      setMs(c.ms);
      if (c.ms >= plan.total) {
        over = true;
        finish();
      }
    };
    // Frames make the fighter move smoothly. The interval keeps the clock and
    // the coach on time when the browser stops drawing frames.
    const loop = () => {
      tick();
      if (!over) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    const timer = setInterval(tick, 200);
    return () => {
      over = true;
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, [running, plan, config.pace, finish]);

  const pause = useCallback((on: boolean) => {
    if (on) hush();
    setPaused(on);
  }, []);

  const skip = useCallback(() => {
    const c = clockRef.current;
    const end = segmentAt(plan, c.ms).end;
    hush();
    if (end >= plan.total) return finish();
    c.ms = end;
    // Just before the boundary, so the next part still announces itself.
    c.fired = end - 1;
    setMs(end);
  }, [plan, finish]);

  // Keep the screen on, and pause when the app goes to the background.
  useEffect(() => {
    if (!running) return;
    let lock: WakeLockSentinel | undefined;
    let over = false;
    navigator.wakeLock?.request('screen').then(
      (l) => (over ? void l.release() : (lock = l)),
      () => undefined,
    );
    const onHide = () => document.hidden && pause(true);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      over = true;
      void lock?.release();
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [running, pause]);

  useEffect(() => {
    if (result) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const onButton = e.target instanceof HTMLButtonElement;
      if (e.key === ' ' && !onButton) {
        e.preventDefault();
        pause(!paused);
      } else if (e.key === 'ArrowRight') skip();
      else if (e.key === 'Escape') pause(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, result, pause, skip]);

  const { pose, limbs, index } = useMemo(() => fighter(plan, ms, reduced), [plan, ms, reduced]);

  if (result) return <Summary config={config} result={result} />;

  const segment = segmentAt(plan, ms);
  const call = segment.kind === 'work' ? callAt(plan, ms) : undefined;
  const left = segment.end - ms;
  const ending = segment.kind === 'work' && left <= 10_000;
  const reminders = config.reminders ?? [];

  return (
    <main className={`session phase-${segment.kind}`}>
      <header className="session-top">
        <p>
          {segment.kind === 'warmup' ? 'Warm-up' : `Round ${segment.round} of ${config.rounds}`}
          <span>{config.title}</span>
        </p>
        <button type="button" className="button ghost" onClick={() => pause(true)}>
          End
        </button>
      </header>

      <div className="session-main">
        <div className="session-time">
          <p className="session-phase">
            {paused ? 'Paused' : ending ? 'Last ten seconds' : PHASE[segment.kind]}
          </p>
          <time className="session-clock">{clock(left)}</time>
          <div className="session-bar" aria-hidden="true">
            <i style={{ transform: `scaleX(${left / (segment.end - segment.start)})` }} />
          </div>
        </div>

        <div className="session-figure">
          <Figure pose={pose} limbs={limbs} mirror={settings.stance === 'southpaw'} />
        </div>

        <div className="session-call" aria-live="off">
          {segment.kind === 'work' && call && (
            <p className={`call ${call.moves.length > 3 ? 'long' : ''}`}>
              {call.moves.map((id, i) => (
                <span key={`${call.start}-${i}`} className={i === index ? 'now' : index === -1 ? 'past' : ''}>
                  {moveLabel(id, settings.calls)}
                </span>
              ))}
            </p>
          )}
          {segment.kind === 'warmup' && (
            <>
              <p className="call">{segment.label}</p>
              <p className="session-hint">{segment.hint}</p>
            </>
          )}
          {segment.kind === 'ready' && (
            <p className="session-hint">Take your stance. Keep your hands up until the bell.</p>
          )}
          {segment.kind === 'rest' && (
            <>
              <p className="call">Breathe</p>
              <p className="session-hint">
                {reminders.length
                  ? reminders[(segment.round - 2) % reminders.length]
                  : 'In through the nose, out through the mouth. Shake your arms loose.'}
              </p>
            </>
          )}
        </div>
      </div>

      {paused ? (
        <div className="session-controls paused" role="group" aria-label="Paused">
          <button type="button" className="button big" autoFocus onClick={() => pause(false)}>
            Resume
          </button>
          <button type="button" className="button big ghost" onClick={finish}>
            End session
          </button>
        </div>
      ) : (
        <div className="session-controls">
          <button type="button" className="button big" onClick={() => pause(true)}>
            Pause
          </button>
          <button type="button" className="button big ghost" onClick={skip}>
            {segment.kind === 'work' ? 'Skip round' : 'Skip'}
          </button>
        </div>
      )}
    </main>
  );
}

function Summary({ config, result }: { config: SessionConfig; result: Tally & { lessonDone: boolean } }) {
  const lesson = config.lessonId ? findLesson(config.lessonId) : undefined;
  const next = lesson && result.lessonDone ? LESSONS[LESSONS.indexOf(lesson) + 1] : undefined;
  const top = Object.entries(result.moves).sort((a, b) => b[1] - a[1]);

  if (!result.rounds) {
    return (
      <main className="page summary">
        <h1>Stopped before the first round was over</h1>
        <p className="lede">Nothing was saved. A round counts once you have done most of it.</p>
        <div className="actions">
          <button type="button" className="button primary" onClick={() => go(lesson ? `learn/${lesson.id}` : 'train')}>
            {lesson ? 'Back to the lesson' : 'Back to training'}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="page summary">
      <h1>{result.lessonDone ? 'Lesson complete' : `${plural(result.rounds, 'round')} done`}</h1>
      <p className="lede">
        {config.title}: {plural(result.rounds, 'round')}, {duration(result.workSec)} of work.
        {lesson && !result.lessonDone && ' Do every round to complete the lesson.'}
      </p>
      {top.length > 0 && (
        <section>
          <h2>What was called</h2>
          <ul className="called">
            {top.map(([id, n]) => (
              <li key={id}>
                <span>{move(id).name}</span>
                <b>{n}</b>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h2>Cool down</h2>
        <p>
          Walk around until your breathing settles. Then stretch your calves, hips, the backs of your
          legs and your shoulders for about 30 seconds each, without bouncing.
        </p>
      </section>
      <div className="actions">
        {next ? (
          <button type="button" className="button primary" onClick={() => go(`learn/${next.id}`)}>
            Next lesson: {next.title}
          </button>
        ) : (
          <button type="button" className="button primary" onClick={() => go('progress')}>
            See your progress
          </button>
        )}
        <button type="button" className="button quiet" onClick={() => go('learn')}>
          Back to lessons
        </button>
      </div>
    </main>
  );
}
