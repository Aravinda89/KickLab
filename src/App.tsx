import { useEffect, useState } from 'react';
import { LearnPage, LessonPage } from './pages/Learn';
import { MovePage, MovesPage } from './pages/Moves';
import { ProgressPage } from './pages/Progress';
import { TrainPage } from './pages/Train';
import { go, useRoute } from './router';
import { unlockAudio } from './session/audio';
import type { SessionConfig } from './session/plan';
import { SessionScreen } from './session/SessionScreen';

const TABS = [
  { id: 'learn', label: 'Learn' },
  { id: 'train', label: 'Train' },
  { id: 'moves', label: 'Moves' },
  { id: 'progress', label: 'Progress' },
];

export function App() {
  const [section = 'learn', id] = useRoute();
  const [session, setSession] = useState<{ config: SessionConfig; key: number } | null>(null);

  const start = (config: SessionConfig) => {
    unlockAudio();
    setSession({ config, key: Date.now() });
    go('session');
  };

  const inSession = section === 'session';
  useEffect(() => {
    // A reload loses the running session, so there is nothing to show here.
    if (inSession && !session) go('train');
  }, [inSession, session]);

  useEffect(() => {
    // Newer browsers return a promise here, which an effect must not return.
    window.scrollTo(0, 0);
  }, [section, id]);

  if (inSession) {
    return session && <SessionScreen key={session.key} config={session.config} />;
  }

  return (
    <>
      <header className="top">
        <a className="wordmark" href="#/learn">KickLab</a>
        <nav aria-label="Main">
          {TABS.map((t) => (
            <a key={t.id} href={`#/${t.id}`} aria-current={t.id === section ? 'page' : undefined}>{t.label}</a>
          ))}
        </nav>
      </header>
      {section === 'train' ? <TrainPage onStart={start} />
        : section === 'moves' ? (id ? <MovePage key={id} id={id} /> : <MovesPage />)
        : section === 'progress' ? <ProgressPage />
        : id ? <LessonPage key={id} id={id} onStart={start} />
        : <LearnPage />}
    </>
  );
}
