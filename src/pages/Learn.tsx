import { useEffect, useState } from 'react';
import { findLesson, LESSONS, STAGES, type Lesson } from '../data/lessons';
import { move } from '../data/moves';
import { CLIPS, clipMs, poseAt } from '../figure/clips';
import { Figure } from '../figure/Figure';
import { MoveStudy } from '../figure/MoveStudy';
import { go } from '../router';
import { totalMinutes, type SessionConfig } from '../session/plan';
import { setLessonDone, useData } from '../store';
import { comboText, duration, plural, StanceChoice, Toggle, useReducedMotion } from '../ui';

function LoopingFigure({ id, mirror }: { id: string; mirror: boolean }) {
  const reduced = useReducedMotion();
  const clip = CLIPS[id];
  const [ms, setMs] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function loop(now) {
      setMs(((now - start) * 0.45) % (clipMs(clip) + 500));
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [clip, reduced]);
  const pose = reduced ? clip.frames[clip.key].pose : poseAt(clip, ms).pose;
  return <Figure pose={pose} limbs={clip.limbs} mirror={mirror} />;
}

export function LearnPage() {
  const { lessons, settings } = useData();
  const done = LESSONS.filter((l) => lessons[l.id]).length;
  const next = LESSONS.find((l) => !lessons[l.id]);
  let number = 0;

  return (
    <main>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-text">
            <h1>{next ? next.title : 'You finished the path'}</h1>
            <p>{next ? next.goal : 'Keep it sharp with rounds of your own, or go back to any lesson.'}</p>
            <a className="button on-colour" href={next ? `#/learn/${next.id}` : '#/train'}>
              {next ? (done ? 'Continue' : 'Start your first lesson') : 'Set up a session'}
            </a>
          </div>
          <div className="hero-figure">
            <LoopingFigure id={next ? next.moves[0] : 'body-kick'} mirror={settings.stance === 'southpaw'} />
          </div>
        </div>
      </section>

      <div className="page">
        <p className="path-count">
          {done ? `${done} of ${LESSONS.length} lessons done` : `${LESSONS.length} short lessons, from your first stance to full rounds`}
        </p>
        {STAGES.map((stage) => (
          <section key={stage.title} className="stage">
            <div className="stage-head">
              <h2>{stage.title}</h2>
              <p>{stage.about}</p>
            </div>
            <ol className="lessons">
              {stage.lessons.map((l) => {
                number++;
                const finished = Boolean(lessons[l.id]);
                return (
                  <li key={l.id}>
                    <a href={`#/learn/${l.id}`} className={l === next ? 'next' : ''}>
                      <span className={`lesson-number ${finished ? 'done' : ''}`}>
                        {finished ? <span role="img" aria-label="Done">✓</span> : number}
                      </span>
                      <span className="lesson-text">
                        <b>{l.title}</b>
                        <span>{l.goal}</span>
                      </span>
                      <span className="lesson-time">{totalMinutes({ ...l.drill, warmup: false })} min</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </main>
  );
}

const config = (lesson: Lesson, warmup: boolean): SessionConfig => ({
  title: lesson.title,
  lessonId: lesson.id,
  ...lesson.drill,
  warmup,
  reminders: lesson.focus,
});

export function LessonPage({ id, onStart }: { id: string; onStart: (c: SessionConfig) => void }) {
  const { lessons, settings } = useData();
  const [warmup, setWarmup] = useState(true);
  const lesson = findLesson(id);
  if (!lesson) {
    return (
      <main className="page">
        <h1>That lesson does not exist</h1>
        <p><a href="#/learn">See all lessons</a></p>
      </main>
    );
  }
  const index = LESSONS.indexOf(lesson);
  const next = LESSONS[index + 1];
  const finished = Boolean(lessons[lesson.id]);
  const { drill } = lesson;

  return (
    <main className="page">
      <a className="back" href="#/learn">All lessons</a>
      <h1>{lesson.title}</h1>
      <p className="lede">{lesson.goal}</p>

      {index === 0 && (
        <section className="first-time">
          <StanceChoice />
          <div>
            <h2>Before you start</h2>
            <ul className="plain">
              <li>Clear a space of about two by two metres, away from furniture and people.</li>
              <li>Train barefoot or in flat shoes on a floor that is not slippery.</li>
              <li>Stop if something hurts. Sore muscles are normal, sharp pain is not.</li>
              <li>If you have a heart condition, an injury or are pregnant, ask your doctor first.</li>
            </ul>
          </div>
        </section>
      )}

      {lesson.moves.map((m) => (
        <section key={m} className="lesson-move">
          <h2>{move(m).name}</h2>
          <p>{move(m).summary}</p>
          <MoveStudy move={move(m)} />
          <p className="after-study">
            <b>Tip</b> {move(m).tip} <a href={`#/moves/${m}`}>Common mistakes</a>
          </p>
        </section>
      ))}

      <section className="drill">
        <div className="drill-text">
          <h2>Now drill it</h2>
          <p>
            {plural(drill.rounds, 'round')} of {duration(drill.workSec)} with {duration(drill.restSec)} rest.
            The coach calls the combination and you throw it, on a bag or in the air.
          </p>
          <ul className="plain">
            {lesson.focus.map((f) => <li key={f}>{f}</li>)}
          </ul>
          <h3>You will hear</h3>
          <ul className="combos">
            {drill.combos.map((c, i) => <li key={i}>{comboText(c, settings.calls)}</li>)}
          </ul>
        </div>
        <div className="drill-start">
          <Toggle label="Warm up first" note="Three guided minutes" checked={warmup} onChange={setWarmup} />
          <button type="button" className="button primary big" onClick={() => onStart(config(lesson, warmup))}>
            Start drill, {totalMinutes({ ...drill, warmup })} min
          </button>
        </div>
      </section>

      <div className="actions lesson-end">
        <button type="button" className="button quiet" onClick={() => setLessonDone(lesson.id, !finished)}>
          {finished ? 'Mark as not done' : 'I know this already, mark as done'}
        </button>
        {next && (
          <button type="button" className="button quiet" onClick={() => go(`learn/${next.id}`)}>
            Next lesson: {next.title}
          </button>
        )}
      </div>
    </main>
  );
}
