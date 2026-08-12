import type { Sermon } from '../domain/sermon';
import { assertValidSermon } from '../domain/validation';

export type SermonAsset = {
  file: string;
};

const sermonAssets: SermonAsset[] = [
  { file: '001-matthew-18.json' },
];

export function listSermonAssets(): SermonAsset[] {
  return sermonAssets;
}

export async function loadSermonAsset(asset: SermonAsset): Promise<Sermon> {
  const response = await fetch(`/assets/sermons/${asset.file}`);
  if (!response.ok) {
    throw new Error(`Could not load sermon asset ${asset.file}.`);
  }

  return assertValidSermon(await response.json());
}
