import { useEffect, useRef, useState } from 'react';
import type { Move } from '../data/moves';
import { useData } from '../store';
import { useReducedMotion } from '../ui';
import { CLIPS, clipMs, poseAt, stepPose } from './clips';
import { Figure } from './Figure';

const PAUSE = 450;
const START_TURN = 32;

/** The animated fighter next to the written steps, kept in sync. */
export function MoveStudy({ move }: { move: Move }) {
  const { settings } = useData();
  const reduced = useReducedMotion();
  const clip = CLIPS[move.id];
  const keyStep = clip.frames[clip.key].step;

  const [playing, setPlaying] = useState(!reduced);
  const [slow, setSlow] = useState(true);
  const [held, setHeld] = useState(keyStep);
  const [ms, setMs] = useState(0);
  const [turn, setTurn] = useState(START_TURN);
  const drag = useRef<{ x: number; turn: number } | null>(null);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let id = requestAnimationFrame(function loop(now) {
      const passed = (now - last) * (slow ? 0.3 : 1);
      last = now;
      setMs((t) => (t + passed) % (clipMs(clip) + PAUSE));
      id = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(id);
  }, [playing, slow, clip]);

  const moment = playing ? poseAt(clip, ms) : { pose: stepPose(clip, held), step: held };
  const flip = settings.stance === 'southpaw' ? -1 : 1;

  return (
    <div className={`study group-${move.group}`}>
      <div className="study-stage">
        <div
          className="study-figure"
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, turn };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const next = drag.current.turn - (e.clientX - drag.current.x) * 0.7 * flip;
            setTurn(((((next + 180) % 360) + 360) % 360) - 180);
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          <Figure
            pose={moment.pose}
            limbs={clip.limbs}
            turn={turn}
            mirror={settings.stance === 'southpaw'}
            label={`${move.name}, step ${moment.step + 1} of ${move.steps.length}`}
          />
        </div>
        <div className="study-controls">
          <button
            type="button"
            className="button quiet"
            onClick={() => {
              setHeld(moment.step);
              setPlaying(!playing);
            }}
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" className="button quiet" aria-pressed={slow} onClick={() => setSlow(!slow)}>
            Slow motion
          </button>
          <label className="turn">
            <span>Turn</span>
            <input
              type="range"
              min={-180}
              max={180}
              value={Math.round(turn)}
              onChange={(e) => setTurn(Number(e.target.value))}
            />
          </label>
        </div>
      </div>
      <ol className="steps">
        {move.steps.map((text, i) => (
          <li key={text}>
            <button
              type="button"
              className={moment.step === i ? 'on' : ''}
              aria-pressed={!playing && held === i}
              onClick={() => {
                setHeld(i);
                setPlaying(false);
              }}
            >
              <b aria-hidden="true">{i + 1}</b>
              <span>{text}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
