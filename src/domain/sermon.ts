export type SermonNodeType = 'big-idea' | 'movement' | 'support' | 'deep-dive';

export type SermonNode = {
  id: string;
  type: SermonNodeType;
  order: number;
  headline: string;
  notes?: string;
  children: SermonNode[];
};

export type Sermon = {
  id: string;
  title: string;
  passage?: string;
  preachedOn?: string;
  root: SermonNode;
};

export type SermonDocument = {
  schemaVersion: 1;
  sermon: Sermon;
};

export const nodeTypeLabels: Record<SermonNodeType, string> = {
  'big-idea': 'Big Idea',
  movement: 'Movement',
  support: 'Support',
  'deep-dive': 'Deep Dive',
};

export const nodeTypeDepth: Record<SermonNodeType, number> = {
  'big-idea': 0,
  movement: 1,
  support: 2,
  'deep-dive': 3,
};

export const childTypeByParent: Partial<Record<SermonNodeType, SermonNodeType>> = {
  'big-idea': 'movement',
  movement: 'support',
  support: 'deep-dive',
};
