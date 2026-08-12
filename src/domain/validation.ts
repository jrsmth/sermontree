import {
  childTypeByParent,
  type Sermon,
  type SermonNode,
  type SermonNodeType,
} from './sermon';
import { normalizeSermon } from './source';
import { maxChildren } from './tree';

export type ValidationResult = { valid: true } | { valid: false; errors: string[] };

const nodeTypes: SermonNodeType[] = ['big-idea', 'movement', 'support', 'deep-dive', 'leaf'];

export function validateSermon(sermon: unknown): ValidationResult {
  const errors: string[] = [];
  const normalized = normalizeSermon(sermon);
  if (!normalized) {
    return { valid: false, errors: ['Sermon JSON must be a one-line summary node or a SermonTree source object.'] };
  }

  validateNode(normalized, 'sermon', errors);

  if (normalized.type !== 'big-idea') {
    errors.push('A sermon must start with one one-line summary node.');
  }

  return errors.length ? { valid: false, errors } : { valid: true };
}

export function assertValidSermon(document: unknown): Sermon {
  const result = validateSermon(document);
  if (!result.valid) throw new Error(result.errors.join('\n'));
  return normalizeSermon(document)!;
}

function validateNode(node: unknown, path: string, errors: string[]): void {
  if (!isObject(node)) {
    errors.push(`${path} must be a node object.`);
    return;
  }
  if (typeof node.id !== 'string') errors.push(`${path}.id must be a string.`);
  if (!nodeTypes.includes(node.type as SermonNodeType)) errors.push(`${path}.type is invalid.`);
  if (typeof node.label !== 'string') errors.push(`${path}.label must be a string.`);
  if (typeof node.code !== 'string') errors.push(`${path}.code must be a string.`);
  if (typeof node.order !== 'number') errors.push(`${path}.order must be a number.`);
  if (typeof node.headline !== 'string') errors.push(`${path}.headline must be a string.`);
  if ('notes' in node && node.notes !== undefined && typeof node.notes !== 'string') {
    errors.push(`${path}.notes must be a string.`);
  }
  if (!Array.isArray(node.children)) {
    errors.push(`${path}.children must be an array.`);
    return;
  }
  if (node.type !== 'deep-dive' && node.children.length > maxChildren) {
    errors.push(`${path} may not have more than three children.`);
  }
  if (node.type === 'deep-dive' && node.children.length > 1) {
    errors.push(`${path} may not have more than one keyed leaf.`);
  }
  if (node.type === 'leaf' && node.children.length > 0) {
    errors.push(`${path} is a keyed leaf and cannot have children.`);
  }

  const expectedChildType = childTypeByParent[node.type as SermonNodeType];
  node.children.forEach((child: SermonNode, index: number) => {
    const childPath = `${path}.children[${index}]`;
    if (isObject(child) && expectedChildType && child.type !== expectedChildType) {
      errors.push(`${childPath} must be a ${expectedChildType} node.`);
    }
    if (isObject(child) && child.order !== index) {
      errors.push(`${childPath}.order must match sibling position ${index}.`);
    }
    validateNode(child, childPath, errors);
  });
}

function isObject(value: unknown): value is Record<string, any> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
