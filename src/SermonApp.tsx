import { useEffect, useRef } from 'react';
import { PreachView } from './components/preach/PreachView';
import { useSermonAssets } from './hooks/useSermonAssets';
import { useSermonState } from './hooks/useSermonState';
import type { Sermon } from './domain/sermon';

export function SermonApp() {
  const { sermon, setSermon, warning, setWarning } = useSermonState();
  const { assets, loading: assetsLoading, error: assetsError, loadSermonAsset } = useSermonAssets();
  const loadedInitialAsset = useRef(false);

  useEffect(() => {
    if (loadedInitialAsset.current || assetsLoading || assets.length === 0) return;
    loadedInitialAsset.current = true;
    void loadAssetSermon(assets[0].file);
  }, [assets, assetsLoading]);

  async function loadAssetSermon(assetId: string) {
    if (!assetId) return;
    const asset = assets.find((candidate) => candidate.file === assetId);
    if (!asset) return;

    try {
      setSermon(await loadSermonAsset(asset));
      setWarning('');
    } catch (caught) {
      setWarning(caught instanceof Error ? caught.message : 'Could not load sermon asset.');
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">SermonTree</p>
          <h1>{sermon.title || sermon.headline || 'Untitled sermon'}</h1>
          <p className="muted">
            {[formatPassage(sermon.passage), sermon.passage?.summary, sermon.date].filter(Boolean).join(' · ')}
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
                <option key={asset.file} value={asset.file}>
                  {fileLabel(asset.file)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      {warning ? <p className="status-message error">{warning}</p> : null}
      {assetsError ? <p className="status-message error">{assetsError}</p> : null}

      <PreachView sermon={sermon} />
    </main>
  );
}

function fileLabel(file: string): string {
  return file.replace(/\.json$/i, '').replace(/[-_]+/g, ' ');
}

function formatPassage(passage: Sermon['passage']): string {
  if (!passage) return '';
  const verses = passage.verses.length ? `:${formatVerses(passage.verses)}` : '';
  return `${passage.book} ${passage.chapter}${verses}`;
}

function formatVerses(verses: number[]): string {
  if (verses.length === 0) return '';
  if (verses.length === 1) return String(verses[0]);
  return `${verses[0]}-${verses[verses.length - 1]}`;
}
