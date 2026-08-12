import { useMemo, useState } from 'react';
import { PrepareView } from './components/prepare/PrepareView';
import { PreachView } from './components/preach/PreachView';
import { createSampleSermon } from './fixtures/sampleSermon';
import { useLocalSermon } from './hooks/useLocalSermon';
import { useSermonAssets } from './hooks/useSermonAssets';
import type { Sermon } from './domain/sermon';

type Mode = 'prepare' | 'preach';

export function SermonApp() {
  const { sermon, setSermon, warning, setWarning, resetToBlank } = useLocalSermon();
  const { assets, loading: assetsLoading, error: assetsError, loadSermonAsset } = useSermonAssets();
  const [mode, setMode] = useState<Mode>('preach');
  const counts = useMemo(() => countCompleteLeaves(sermon), [sermon]);

  function loadSample() {
    setSermon(createSampleSermon());
    setWarning('');
  }

  async function loadAssetSermon(assetId: string) {
    if (!assetId) return;
    const asset = assets.find((candidate) => candidate.id === assetId);
    if (!asset) return;

    try {
      setSermon(await loadSermonAsset(asset));
      setWarning('');
      setMode('preach');
    } catch (caught) {
      setWarning(caught instanceof Error ? caught.message : 'Could not load sermon asset.');
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">SermonTree</p>
          <h1>{sermon.title}</h1>
          <p className="muted">
            {sermon.passage || 'No passage set'}
            {sermon.preachedOn ? ` · ${formatDate(sermon.preachedOn)}` : ''}
            {' · '}
            {counts} deep dive points
          </p>
        </div>
        <div className="header-controls">
          <label className="asset-picker">
            <span>Sermon asset</span>
            <select
              onChange={(event) => void loadAssetSermon(event.target.value)}
              defaultValue=""
              disabled={assetsLoading || assets.length === 0}
            >
              <option value="">{assetsLoading ? 'Loading sermons...' : 'Load sermon...'}</option>
              {assets.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.title}
                </option>
              ))}
            </select>
          </label>
          <nav className="mode-switch" aria-label="Application mode">
            <button className={mode === 'prepare' ? 'active' : ''} onClick={() => setMode('prepare')}>
              Prepare
            </button>
            <button className={mode === 'preach' ? 'active' : ''} onClick={() => setMode('preach')}>
              Preach
            </button>
          </nav>
        </div>
      </header>

      {warning ? <p className="status-message error">{warning}</p> : null}
      {assetsError ? <p className="status-message error">{assetsError}</p> : null}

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

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(date);
}
