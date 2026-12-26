import { useRef, useState } from 'react';
import { findMove, MOVES } from '../data/moves';
import { calendar, moveTotals, weekStreak, type Day } from '../progress';
import { exportData, parse, removeSession, update, useData, useSaved } from '../store';
import { duration, plural } from '../ui';

const WEEKS = 5;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const dateText = (d: Date) => d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
const shade = (d: Day) => (!d.sessions ? 0 : d.minutes < 6 ? 1 : d.minutes < 12 ? 2 : 3);

export function ProgressPage() {
  const data = useData();
  const saved = useSaved();
  const { sessions } = data;
  const now = Date.now();

  if (!sessions.length) {
    return (
      <main className="page">
        <h1>No rounds yet</h1>
        <p className="lede">Finish a round and it shows up here, with the moves you practised and the days you trained.</p>
        <div className="actions">
          <a className="button primary" href="#/learn">Go to your next lesson</a>
          <a className="button quiet" href="#/train">Set up free rounds</a>
        </div>
        <Backup saved={saved} />
      </main>
    );
  }

  const days = calendar(sessions, now, WEEKS);
  const totals = moveTotals(sessions);
  const practised = Object.entries(totals)
    .filter(([id]) => findMove(id))
    .sort((a, b) => b[1] - a[1]);
  const most = practised[0]?.[1] ?? 1;
  const missing = MOVES.filter((m) => m.id !== 'stance' && !totals[m.id]);
  const streak = weekStreak(sessions, now);
  const rounds = sessions.reduce((t, s) => t + s.rounds, 0);
  const minutes = Math.round(sessions.reduce((t, s) => t + s.workSec, 0) / 60);

  return (
    <main className="page">
      <h1>{streak > 1 ? `${streak} weeks in a row` : streak === 1 ? 'You trained this week' : 'Ready for another round?'}</h1>
      <p className="lede">
        {plural(rounds, 'round')} and {plural(minutes, 'minute')} of work over {plural(sessions.length, 'session')}.
      </p>

      <div className="progress">
        <section>
          <h2>Last five weeks</h2>
          <table className="calendar">
            <thead>
              <tr>{DAYS.map((d) => <th key={d} scope="col">{d}</th>)}</tr>
            </thead>
            <tbody>
              {Array.from({ length: WEEKS }, (_, w) => (
                <tr key={w}>
                  {days.slice(w * 7, w * 7 + 7).map((d) => {
                    const text = d.sessions
                      ? `${dateText(d.date)}: ${plural(d.minutes, 'minute')} of work`
                      : `${dateText(d.date)}: no training`;
                    return (
                      <td key={d.date.getTime()} className={d.future ? 'future' : `shade-${shade(d)}`} title={d.future ? undefined : text}>
                        <span aria-hidden="true">{d.date.getDate()}</span>
                        <span className="sr">{text}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="legend">
            <i className="shade-1" /> under 6 min <i className="shade-2" /> 6 to 11 <i className="shade-3" /> 12 or more
          </p>
        </section>

        <section>
          <h2>Moves you practised</h2>
          <ul className="bars">
            {practised.map(([id, n]) => (
              <li key={id} title={`${findMove(id)?.name}: called ${plural(n, 'time')}`}>
                <a href={`#/moves/${id}`}>{findMove(id)?.name}</a>
                <span className="bar"><i style={{ width: `${(n / most) * 100}%` }} /></span>
                <b>{n}</b>
              </li>
            ))}
          </ul>
          {missing.length > 0 && (
            <p className="missing">
              Not yet: {missing.map((m, i) => (
                <span key={m.id}>{i > 0 && ', '}<a href={`#/moves/${m.id}`}>{m.name.toLowerCase()}</a></span>
              ))}
            </p>
          )}
        </section>
      </div>

      <section>
        <h2>Sessions</h2>
        <ul className="history">
          {[...sessions].sort((a, b) => b.at - a.at).slice(0, 30).map((s) => (
            <li key={s.id}>
              <span>
                <b>{s.title}</b>
                <small>{dateText(new Date(s.at))}</small>
              </span>
              <span>{plural(s.rounds, 'round')}, {duration(s.workSec)}</span>
              <button
                type="button"
                className="button text"
                aria-label={`Delete ${s.title}, ${dateText(new Date(s.at))}`}
                onClick={() => confirm('Delete this session? This cannot be undone.') && removeSession(s.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>
      <Backup saved={saved} />
    </main>
  );
}

function Backup({ saved }: { saved: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `kicklab-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Backup saved to your downloads.');
  };

  const restore = async (file: File) => {
    const next = parse(await file.text());
    if (!next) return setMessage('That file is not a KickLab backup. Nothing was changed.');
    const text = `Replace everything in this browser with the backup (${plural(next.sessions.length, 'session')})?`;
    if (!confirm(text)) return;
    update(() => next);
    setMessage(`Restored ${plural(next.sessions.length, 'session')}.`);
  };

  return (
    <section className="backup">
      <h2>Your data</h2>
      <p>
        Everything stays in this browser. Nothing is sent anywhere, so clearing your browser data
        deletes it. Save a backup to keep it or move it to another device.
      </p>
      {!saved && <p role="alert" className="alert">This browser is blocking storage, so your progress will be lost when you close the page.</p>}
      <div className="actions">
        <button type="button" className="button quiet" onClick={download}>Save a backup</button>
        <button type="button" className="button quiet" onClick={() => input.current?.click()}>Restore a backup</button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void restore(file);
          }}
        />
      </div>
      <p role="status" className="note">{message}</p>
    </section>
  );
}
