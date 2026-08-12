import { useMemo, useState } from 'react';
import { PrepareView } from './components/prepare/PrepareView';
import { PreachView } from './components/preach/PreachView';
import { createSampleSermon } from './fixtures/sampleSermon';
import { useLocalSermon } from './hooks/useLocalSermon';
import type { Sermon } from './domain/sermon';

type Mode = 'prepare' | 'preach';

export function SermonApp() {
  const { sermon, setSermon, warning, setWarning, resetToBlank } = useLocalSermon();
  const [mode, setMode] = useState<Mode>('preach');
  const counts = useMemo(() => countCompleteLeaves(sermon), [sermon]);

  function loadSample() {
    setSermon(createSampleSermon());
    setWarning('');
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">SermonTree</p>
          <h1>{sermon.title}</h1>
          <p className="muted">{sermon.passage || 'No passage set'} · {counts} deep dive points</p>
        </div>
        <nav className="mode-switch" aria-label="Application mode">
          <button className={mode === 'prepare' ? 'active' : ''} onClick={() => setMode('prepare')}>
            Prepare
          </button>
          <button className={mode === 'preach' ? 'active' : ''} onClick={() => setMode('preach')}>
            Preach
          </button>
        </nav>
      </header>

      {warning ? <p className="status-message error">{warning}</p> : null}

      {mode === 'prepare' ? (
        <PrepareView
          sermon={sermon}
          onChange={setSermon}
          onReset={resetToBlank}
          onLoadSample={loadSample}
          onMessage={setWarning}
        />
      ) : (
        <PreachView sermon={sermon} />
      )}
    </main>
  );
}

function countCompleteLeaves(sermon: Sermon): number {
  let count = 0;
  const visit = (node: Sermon['root']) => {
    if (node.type === 'deep-dive') count += 1;
    node.children.forEach(visit);
  };
  visit(sermon.root);
  return count;
}
