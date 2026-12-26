import { LESSONS } from '../data/lessons';
import { findMove, GROUPS, MOVES } from '../data/moves';
import { CLIPS } from '../figure/clips';
import { Figure } from '../figure/Figure';
import { MoveStudy } from '../figure/MoveStudy';
import { useData } from '../store';
import { StanceChoice } from '../ui';

export function MovesPage() {
  const { settings } = useData();
  return (
    <main className="page">
      <h1>Every move, step by step</h1>
      <p className="lede">Open one to watch it slowly, turn the fighter around and stop at any step.</p>
      <StanceChoice />
      {GROUPS.map((g) => (
        <section key={g.id} className={`move-group group-${g.id}`}>
          <h2>{g.name}</h2>
          <ul className="move-grid">
            {MOVES.filter((m) => m.group === g.id).map((m) => {
              const clip = CLIPS[m.id];
              return (
                <li key={m.id}>
                  <a href={`#/moves/${m.id}`}>
                    <Figure
                      pose={clip.frames[clip.key].pose}
                      limbs={clip.limbs}
                      mirror={settings.stance === 'southpaw'}
                    />
                    <span className="move-name">
                      {m.name}
                      {m.number && <span className="move-number" title="Called as this number">{m.number}</span>}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}

export function MovePage({ id }: { id: string }) {
  const m = findMove(id);
  if (!m) {
    return (
      <main className="page">
        <h1>That move does not exist</h1>
        <p><a href="#/moves">See all moves</a></p>
      </main>
    );
  }
  const lesson = LESSONS.find((l) => l.moves.includes(m.id));
  return (
    <main className="page">
      <a className="back" href="#/moves">All moves</a>
      <h1>{m.name}</h1>
      <p className="lede">
        {m.summary}
        {m.number && ` Called as number ${m.number}.`}
      </p>
      <MoveStudy move={m} />
      <div className="move-notes">
        <section>
          <h2>Common mistakes</h2>
          <ul className="plain">
            {m.mistakes.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </section>
        <section>
          <h2>Tip</h2>
          <p>{m.tip}</p>
          {lesson && (
            <a className="button quiet" href={`#/learn/${lesson.id}`}>
              Drill it in the lesson: {lesson.title}
            </a>
          )}
        </section>
      </div>
    </main>
  );
}
