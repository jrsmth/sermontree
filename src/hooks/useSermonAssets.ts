import { useEffect, useState } from 'react';
import {
  loadSermonAsset,
  loadSermonAssetManifest,
  type SermonAsset,
} from '../persistence/assets';

export function useSermonAssets() {
  const [assets, setAssets] = useState<SermonAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    loadSermonAssetManifest()
      .then((sermons) => {
        if (!cancelled) {
          setAssets(sermons);
          setError('');
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setAssets([]);
          setError(caught instanceof Error ? caught.message : 'Could not load sermon assets.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { assets, loading, error, loadSermonAsset };
}
