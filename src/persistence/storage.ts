import type { Sermon, SermonDocument } from '../domain/sermon';
import { validateDocument, validateSermon } from '../domain/validation';
import { createSampleSermon } from '../fixtures/sampleSermon';

const storageKey = 'sermontree.currentSermon.v1';

export function loadSermon(): { sermon: Sermon; warning?: string } {
  const stored = localStorage.getItem(storageKey);
  if (!stored) return { sermon: createSampleSermon() };

  try {
    const parsed = JSON.parse(stored) as unknown;
    const result = validateSermon(parsed);
    if (!result.valid) {
      return {
        sermon: createSampleSermon(),
        warning: `Stored sermon was invalid and a sample sermon was loaded instead: ${result.errors[0]}`,
      };
    }
    return { sermon: parsed as Sermon };
  } catch {
    return {
      sermon: createSampleSermon(),
      warning: 'Stored sermon JSON was corrupt and a sample sermon was loaded instead.',
    };
  }
}

export function saveSermon(sermon: Sermon): void {
  localStorage.setItem(storageKey, JSON.stringify(sermon));
}

export function clearStoredSermon(): void {
  localStorage.removeItem(storageKey);
}

export function exportSermonDocument(sermon: Sermon): SermonDocument {
  return {
    schemaVersion: 1,
    sermon,
  };
}

export function importSermonDocument(json: string): { sermon?: Sermon; error?: string } {
  try {
    const parsed = JSON.parse(json) as unknown;
    const result = validateDocument(parsed);
    if (!result.valid) return { error: result.errors.join('\n') };
    return { sermon: (parsed as SermonDocument).sermon };
  } catch {
    return { error: 'Import failed because the file is not valid JSON.' };
  }
}
