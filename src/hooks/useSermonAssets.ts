import { useEffect, useState } from 'react';
import {
  listSermonAssets,
  loadSermonAsset,
  type SermonAsset,
} from '../persistence/assets';

export function useSermonAssets() {
  const [assets, setAssets] = useState<SermonAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setAssets(listSermonAssets());
    setError('');
    setLoading(false);
  }, []);

  return { assets, loading, error, loadSermonAsset };
}
