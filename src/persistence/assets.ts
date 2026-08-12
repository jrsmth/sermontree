import type { Sermon } from '../domain/sermon';
import { assertValidDocument } from '../domain/validation';

export type SermonAsset = {
  id: string;
  title: string;
  passage?: string;
  preachedOn?: string;
  file: string;
};

export type SermonAssetManifest = {
  sermons: SermonAsset[];
};

const manifestPath = '/assets/sermons/manifest.json';

export async function loadSermonAssetManifest(): Promise<SermonAsset[]> {
  const response = await fetch(manifestPath);
  if (!response.ok) {
    throw new Error(`Could not load sermon asset manifest at ${manifestPath}.`);
  }

  const manifest = (await response.json()) as SermonAssetManifest;
  return Array.isArray(manifest.sermons) ? manifest.sermons : [];
}

export async function loadSermonAsset(asset: SermonAsset): Promise<Sermon> {
  const response = await fetch(`/assets/sermons/${asset.file}`);
  if (!response.ok) {
    throw new Error(`Could not load sermon asset ${asset.file}.`);
  }

  const document = assertValidDocument(await response.json());
  return document.sermon;
}
