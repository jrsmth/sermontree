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
    order,
    headline,
    notes: `${headline}\n\nSpeaker notes for ${headline}. Add illustrations, transitions, quotations, applications, and pastoral prompts here.`,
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
          `Deep Dive ${movementNumber}.${supportNumber}.${deepNumber}`,
        );
      });

      return node(
        'support',
        supportIndex,
        `Support ${movementNumber}.${supportNumber}`,
        deepDives,
      );
    });

    return node('movement', movementIndex, `Movement ${movementNumber}`, supports);
  });

  return {
    id: 'sample-sermon',
    title: 'Sample SermonTree Sermon',
    passage: 'John 15:1-11',
    preachedOn: '',
    root: {
      id: 'sample-big-idea',
      type: 'big-idea',
      order: 0,
      headline: 'Abiding in Christ produces fruit, joy, and faithful witness.',
      notes:
        'Use this Big Idea to keep the whole sermon anchored.\n\nThe sample sermon is intentionally generic so the full tree structure can be tested without depending on polished sermon content.',
      children: movements,
    },
  };
}

export const sampleSermon = createSampleSermon();
