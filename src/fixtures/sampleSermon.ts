import type { Sermon, SermonNode, SermonNodeType } from '../domain/sermon';

let idCounter = 0;

function fixtureId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

function node(type: SermonNodeType, order: number, headline: string, children: SermonNode[] = []): SermonNode {
  return {
    id: fixtureId(type),
    type,
    label: labelForType(type),
    code: codeForType(type, order),
    order,
    headline,
    notes: '',
    children,
  };
}

export function createSampleSermon(): Sermon {
  idCounter = 0;

  const movements = Array.from({ length: 3 }, (_, movementIndex) => {
    const movementNumber = movementIndex + 1;
    const supports = Array.from({ length: 3 }, (_, supportIndex) => {
      const supportNumber = supportIndex + 1;
      const deepDives = Array.from({ length: 3 }, (_, deepIndex) => {
        const deepNumber = deepIndex + 1;
        return node(
          'deep-dive',
          deepIndex,
          `Fifteen-minute ${movementNumber}.${supportNumber}.${deepNumber}`,
        );
      });

      return node(
        'support',
        supportIndex,
        `Five-minute ${movementNumber}.${supportNumber}`,
        deepDives,
      );
    });

    return node('movement', movementIndex, `Three-point ${movementNumber}`, supports);
  });

  return {
    id: 'sample-big-idea',
    type: 'big-idea',
    label: 'One-line summary',
    code: '',
    order: 0,
    headline: 'Abiding in Christ produces fruit, joy, and faithful witness.',
    notes: '',
    children: movements,
  };
}

export const sampleSermon = createSampleSermon();

function labelForType(type: SermonNodeType): string {
  if (type === 'big-idea') return 'One-line summary';
  if (type === 'movement') return 'Three points';
  if (type === 'support') return 'Five-minute';
  return 'Fifteen-minute';
}

function codeForType(type: SermonNodeType, order: number): string {
  if (type === 'movement') return String.fromCharCode(65 + order);
  return String(order + 1);
}
