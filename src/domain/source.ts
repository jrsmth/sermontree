import type { Sermon, SermonNode, SermonPassage, SermonSource } from './sermon';

export function normalizeSermon(input: unknown): Sermon | undefined {
  if (!isObject(input)) return undefined;
  if (isSermonNode(input)) return input as Sermon;
  if (!isSermonSource(input)) return undefined;

  const fifteenMinute = isFifteenMinute(input['fifteen-minute']) ? input['fifteen-minute'] : {};
  const fiveMinute = isFiveMinute(input['five-minute']) ? input['five-minute'] : {};
  const leaves = isRecordOfStrings(input.leaves) ? input.leaves : {};
  const threePoints = isRecordOfStrings(input['three-points']) ? input['three-points'] : {};
  const movementEntries = Object.entries(threePoints);

  return {
    id: sourceId(input.id),
    type: 'big-idea',
    label: 'One-line summary',
    code: '',
    order: 0,
    title: input.title,
    date: input.date,
    passage: isPassage(input.passage) ? input.passage : undefined,
    headline: input['one-liner'] || input.title || 'Untitled sermon',
    notes: '',
    children: movementEntries.map(([movementKey, headline], movementIndex) =>
      makeMovement(movementKey, headline, movementIndex, fiveMinute[movementKey], fifteenMinute[movementKey], leaves),
    ),
  };
}

function makeMovement(
  key: string,
  headline: string,
  order: number,
  fiveMinute: Record<string, string> | undefined,
  supports: Record<string, Record<string, string>> | undefined,
  leaves: Record<string, string>,
): SermonNode {
  return {
    id: key,
    type: 'movement',
    label: labelFromMovementKey(key),
    code: keyPrefix(key),
    order,
    headline,
    notes: '',
    children: supportKeys(fiveMinute, supports).map((supportKey, supportIndex) => {
      const deepDives = supports?.[supportKey] ?? {};
      return {
        id: supportKey,
        type: 'support',
        label: 'Five-minute',
        code: supportKey.toUpperCase(),
        order: supportIndex,
        headline: fiveMinute?.[supportKey] ?? '',
        notes: '',
        children: Object.entries(deepDives).map(([deepDiveKey, headline], deepDiveIndex) => {
          const leaf = leaves[deepDiveKey]?.trim();
          return {
            id: deepDiveKey,
            type: 'deep-dive',
            label: 'Fifteen-minute',
            code: deepDiveKey.toUpperCase(),
            order: deepDiveIndex,
            headline,
            notes: '',
            children: leaf
              ? [
                  {
                    id: `${deepDiveKey}:leaf`,
                    type: 'leaf',
                    label: 'Leaf',
                    code: deepDiveKey.toUpperCase(),
                    order: 0,
                    headline: leaf,
                    notes: '',
                    children: [],
                  },
                ]
              : [],
          };
        }),
      };
    }),
  };
}

function isSermonNode(value: Record<string, unknown>): boolean {
  return (
    typeof value.id === 'string' &&
    value.type === 'big-idea' &&
    typeof value.order === 'number' &&
    typeof value.headline === 'string' &&
    Array.isArray(value.children)
  );
}

function isSermonSource(value: Record<string, unknown>): value is SermonSource {
  return (
    typeof value.title === 'string' ||
    typeof value['one-liner'] === 'string' ||
    isRecordOfStrings(value['three-points']) ||
    isFifteenMinute(value['fifteen-minute'])
  );
}

function isPassage(value: unknown): value is SermonPassage {
  return (
    isObject(value) &&
    typeof value.book === 'string' &&
    typeof value.chapter === 'number' &&
    Array.isArray(value.verses) &&
    value.verses.every((verse) => typeof verse === 'number') &&
    (!('summary' in value) || value.summary === undefined || typeof value.summary === 'string')
  );
}

function isRecordOfStrings(value: unknown): value is Record<string, string> {
  return isObject(value) && Object.values(value).every((entry) => typeof entry === 'string');
}

function isFiveMinute(value: unknown): value is Record<string, Record<string, string>> {
  return isObject(value) && Object.values(value).every((entry) => isRecordOfStrings(entry));
}

function isFifteenMinute(value: unknown): value is Record<string, Record<string, Record<string, string>>> {
  return (
    isObject(value) &&
    Object.values(value).every(
      (movement) =>
        isObject(movement) &&
        Object.values(movement).every(
          (support) => isObject(support) && Object.values(support).every((leaf) => typeof leaf === 'string'),
        ),
    )
  );
}

function sourceId(id: string | number | undefined): string {
  if (typeof id === 'string') return id;
  if (typeof id === 'number') return String(id);
  return 'sermon';
}

function labelFromMovementKey(key: string): string {
  const [prefix, label] = key.split(':');
  const letter = prefix ? `${prefix.toUpperCase()}. ` : '';
  return label ? `${letter}${titleCase(label.replace(/-/g, ' '))}` : `${letter}Three points`;
}

function keyPrefix(key: string): string {
  return key.split(':')[0]?.toUpperCase() ?? '';
}

function supportKeys(
  fiveMinute: Record<string, string> | undefined,
  supports: Record<string, Record<string, string>> | undefined,
): string[] {
  return Array.from(new Set([...Object.keys(fiveMinute ?? {}), ...Object.keys(supports ?? {})])).sort();
}

function titleCase(value: string): string {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function isObject(value: unknown): value is Record<string, any> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
