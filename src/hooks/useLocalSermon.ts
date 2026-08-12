import { useEffect, useMemo, useState } from 'react';
import type { Sermon } from '../domain/sermon';
import { createBlankSermon } from '../domain/tree';
import { clearStoredSermon, loadSermon, saveSermon } from '../persistence/storage';

export function useLocalSermon() {
  const initial = useMemo(() => loadSermon(), []);
  const [sermon, setSermon] = useState<Sermon>(initial.sermon);
  const [warning, setWarning] = useState(initial.warning ?? '');

  useEffect(() => {
    saveSermon(sermon);
  }, [sermon]);

  function resetToBlank() {
    const blank = createBlankSermon();
    clearStoredSermon();
    setSermon(blank);
    setWarning('');
  }

  return { sermon, setSermon, warning, setWarning, resetToBlank };
}
