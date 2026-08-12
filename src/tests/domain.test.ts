import { describe, expect, it } from 'vitest';
import type { SermonDocument } from '../domain/sermon';
import { validateDocument, validateSermon } from '../domain/validation';
import { createSampleSermon } from '../fixtures/sampleSermon';
import { addChild, countTypes, createBlankSermon, visiblePreachIds } from '../domain/tree';
import { exportSermonDocument, importSermonDocument } from '../persistence/storage';

describe('sermon domain validation', () => {
  it('requires exactly one Big Idea root', () => {
    const sermon = createBlankSermon();
    expect(validateSermon(sermon).valid).toBe(true);
    expect(validateSermon({ ...sermon, root: { ...sermon.root, type: 'movement' } }).valid).toBe(false);
  });

  it('prevents more than three structural children', () => {
    let sermon = createBlankSermon();
    sermon = addChild(sermon, sermon.root.id);
    sermon = addChild(sermon, sermon.root.id);
    sermon = addChild(sermon, sermon.root.id);
    sermon = addChild(sermon, sermon.root.id);
    expect(sermon.root.children).toHaveLength(3);
    expect(validateSermon(sermon).valid).toBe(true);
  });

  it('rejects Deep Dive children', () => {
    const sermon = createSampleSermon();
    const deepDive = sermon.root.children[0].children[0].children[0];
    deepDive.children.push({ ...deepDive, id: 'invalid-child', order: 0, children: [] });
    expect(validateSermon(sermon).valid).toBe(false);
  });

  it('rejects invalid hierarchy child types', () => {
    const sermon = createBlankSermon();
    sermon.root.children.push({
      id: 'wrong',
      type: 'support',
      order: 0,
      headline: 'Wrong level',
      children: [],
    });
    expect(validateSermon(sermon).valid).toBe(false);
  });

  it('counts a complete 1-3-9-27 sermon', () => {
    const counts = countTypes(createSampleSermon());
    expect(counts['big-idea']).toBe(1);
    expect(counts.movement).toBe(3);
    expect(counts.support).toBe(9);
    expect(counts['deep-dive']).toBe(27);
  });

  it('keeps expansion independent by branch', () => {
    const sermon = createSampleSermon();
    const movementTwo = sermon.root.children[1];
    const supportTwoTwo = movementTwo.children[1];
    const expanded = new Set([sermon.root.id, movementTwo.id, supportTwoTwo.id]);
    const visibleIds = visiblePreachIds(sermon.root, expanded);

    expect(visibleIds).toContain(movementTwo.children[1].children[0].id);
    expect(visibleIds).not.toContain(sermon.root.children[0].children[0].id);
    expect(visibleIds).not.toContain(sermon.root.children[2].children[0].id);
  });

  it('exports and imports structure and notes', () => {
    const sermon = createSampleSermon();
    sermon.root.children[0].children[0].children[0].notes = 'Preserved notes';
    const document = exportSermonDocument(sermon);
    const result = importSermonDocument(JSON.stringify(document));

    expect(result.error).toBeUndefined();
    expect(result.sermon?.root.children[0].children[0].children[0].notes).toBe('Preserved notes');
    expect(validateDocument(document).valid).toBe(true);
  });

  it('rejects invalid imported data safely', () => {
    const badDocument: SermonDocument = {
      schemaVersion: 1,
      sermon: { ...createBlankSermon(), root: { ...createBlankSermon().root, type: 'support' } },
    };
    const result = importSermonDocument(JSON.stringify(badDocument));

    expect(result.sermon).toBeUndefined();
    expect(result.error).toContain('Big Idea');
  });
});
