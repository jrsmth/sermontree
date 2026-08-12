export type SermonNodeType = 'big-idea' | 'movement' | 'support' | 'deep-dive' | 'leaf';

export type SermonNode = {
  id: string;
  type: SermonNodeType;
  label: string;
  code: string;
  order: number;
  headline: string;
  notes?: string;
  children: SermonNode[];
};

export type SermonPassage = {
  book: string;
  chapter: number;
  verses: number[];
  summary?: string;
};

export type Sermon = SermonNode & {
  title?: string;
  date?: string;
  passage?: SermonPassage;
};

export type SermonSource = {
  id?: string | number;
  date?: string;
  title?: string;
  passage?: SermonPassage;
  'one-liner'?: string;
  'three-points'?: Record<string, string>;
  'five-minute'?: Record<string, Record<string, string>>;
  'fifteen-minute'?: Record<string, Record<string, Record<string, string>>>;
  leaves?: Record<string, string>;
};

export const childTypeByParent: Partial<Record<SermonNodeType, SermonNodeType>> = {
  'big-idea': 'movement',
  movement: 'support',
  support: 'deep-dive',
  'deep-dive': 'leaf',
};
