import { useState } from 'react';
import type { Sermon } from '../domain/sermon';
import { createSampleSermon } from '../fixtures/sampleSermon';

export function useSermonState() {
  const [sermon, setSermon] = useState<Sermon>(() => createSampleSermon());
  const [warning, setWarning] = useState('');

  return { sermon, setSermon, warning, setWarning };
}
