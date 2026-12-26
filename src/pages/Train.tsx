import { pool, type Focus, type Level } from '../data/combos';
import { canSpeak } from '../session/audio';
import { totalMinutes, type Pace, type SessionConfig } from '../session/plan';
import { setSettings, setTrain, useData } from '../store';
import { Choice, comboText, plural, StanceChoice, Toggle } from '../ui';

const LEVEL_NOTE: Record<Level, string> = {
  1: 'One or two moves at a time.',
  2: 'Two or three moves at a time.',
  3: 'Three to five moves at a time.',
};

const PACE_NOTE: Record<Pace, string> = {
  slow: 'Plenty of time to reset your stance between calls.',
  steady: 'A normal training rhythm.',
  fast: 'Hardly any time to think. Good for conditioning.',
};

/** Three examples spread across the pool. */
const examples = (combos: string[][]) =>
  [0, 0.45, 0.9].map((x) => combos[Math.floor(x * combos.length)]);

export function TrainPage({ onStart }: { onStart: (c: SessionConfig) => void }) {
  const { settings } = useData();
  const t = settings.train;
  const combos = pool(t.level, t.focus);

  return (
    <main className="page">
      <h1>Set up your rounds</h1>
      <p className="lede">The coach calls combinations out loud. You throw them on a bag, on pads or in the air.</p>

      <div className="train">
        <div className="train-form">
          <Choice<Focus>
            label="What to train"
            value={t.focus}
            onChange={(focus) => setTrain({ focus })}
            options={[
              { value: 'punches', label: 'Punches' },
              { value: 'strikes', label: 'Punches and kicks' },
              { value: 'all', label: 'With defence' },
            ]}
          />
          <Choice<Level>
            label="Combinations"
            value={t.level}
            onChange={(level) => setTrain({ level })}
            options={[
              { value: 1, label: 'Short' },
              { value: 2, label: 'Medium' },
              { value: 3, label: 'Long' },
            ]}
            note={LEVEL_NOTE[t.level]}
          />
          <Choice<Pace>
            label="Pace of the calls"
            value={t.pace}
            onChange={(pace) => setTrain({ pace })}
            options={[
              { value: 'slow', label: 'Slow' },
              { value: 'steady', label: 'Steady' },
              { value: 'fast', label: 'Fast' },
            ]}
            note={PACE_NOTE[t.pace]}
          />
          <div className="choice stepper">
            <span id="rounds-label">Rounds</span>
            <div role="group" aria-labelledby="rounds-label">
              <button type="button" className="button quiet" aria-label="One round less" disabled={t.rounds <= 1} onClick={() => setTrain({ rounds: t.rounds - 1 })}>−</button>
              <output>{t.rounds}</output>
              <button type="button" className="button quiet" aria-label="One round more" disabled={t.rounds >= 12} onClick={() => setTrain({ rounds: t.rounds + 1 })}>+</button>
            </div>
          </div>
          <Choice
            label="Round length"
            value={t.workSec}
            onChange={(workSec) => setTrain({ workSec })}
            options={[
              { value: 60, label: '1 min' },
              { value: 120, label: '2 min' },
              { value: 180, label: '3 min' },
            ]}
          />
          <Choice
            label="Rest between rounds"
            value={t.restSec}
            onChange={(restSec) => setTrain({ restSec })}
            options={[
              { value: 30, label: '30 sec' },
              { value: 60, label: '1 min' },
              { value: 90, label: '1½ min' },
            ]}
          />
          <Toggle label="Warm up first" note="Three guided minutes" checked={t.warmup} onChange={(warmup) => setTrain({ warmup })} />
        </div>

        <aside className="train-start">
          <p className="train-total">
            {totalMinutes(t)} <span>min</span>
          </p>
          <p>{plural(t.rounds, 'round')}{t.warmup ? ', with a warm-up' : ''}. You will hear calls like:</p>
          <ul className="combos">
            {examples(combos).map((c, i) => <li key={i}>{comboText(c, settings.calls)}</li>)}
          </ul>
          <button
            type="button"
            className="button primary big"
            onClick={() => onStart({
              title: 'Free rounds',
              rounds: t.rounds,
              workSec: t.workSec,
              restSec: t.restSec,
              pace: t.pace,
              warmup: t.warmup,
              combos,
            })}
          >
            Start training
          </button>
        </aside>
      </div>

      <section className="setup">
        <h2>Your setup</h2>
        <StanceChoice />
        <Choice
          label="Punches are called by"
          value={settings.calls}
          onChange={(calls) => setSettings({ calls })}
          options={[
            { value: 'names', label: 'Name' },
            { value: 'numbers', label: 'Number' },
          ]}
          note={settings.calls === 'numbers' ? '1 jab, 2 cross, 3 lead hook, 4 rear hook, 5 lead uppercut, 6 rear uppercut.' : 'For example: jab, cross, hook.'}
        />
        <Toggle
          label="Coach voice"
          note={canSpeak() ? 'Uses the voice built into your device' : 'This browser has no built-in voice, so calls are shown on screen only'}
          checked={settings.voice}
          onChange={(voice) => setSettings({ voice })}
        />
        <Toggle label="Bell and countdown sounds" checked={settings.sounds} onChange={(sounds) => setSettings({ sounds })} />
      </section>
    </main>
  );
}
