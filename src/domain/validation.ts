import {
  childTypeByParent,
  type Sermon,
  type SermonDocument,
  type SermonNode,
  type SermonNodeType,
} from './sermon';
import { maxChildren } from './tree';

export type ValidationResult = { valid: true } | { valid: false; errors: string[] };

const nodeTypes: SermonNodeType[] = ['big-idea', 'movement', 'support', 'deep-dive'];

export function validateSermon(sermon: unknown): ValidationResult {
  const errors: string[] = [];
  if (!isObject(sermon)) {
    return { valid: false, errors: ['Sermon must be an object.'] };
  }

  if (typeof sermon.id !== 'string') errors.push('Sermon id must be a string.');
  if (typeof sermon.title !== 'string') errors.push('Sermon title must be a string.');
  if ('passage' in sermon && sermon.passage !== undefined && typeof sermon.passage !== 'string') {
    errors.push('Sermon passage must be a string.');
  }
  if ('preachedOn' in sermon && sermon.preachedOn !== undefined && typeof sermon.preachedOn !== 'string') {
    errors.push('Sermon preachedOn date must be a string.');
  }
  validateNode(sermon.root, 'root', errors);

  if (isObject(sermon.root) && sermon.root.type !== 'big-idea') {
    errors.push('A sermon must have exactly one Big Idea root node.');
  }

  return errors.length ? { valid: false, errors } : { valid: true };
}

export function validateDocument(document: unknown): ValidationResult {
  if (!isObject(document)) {
    return { valid: false, errors: ['Imported JSON must be an object.'] };
  }
  if (document.schemaVersion !== 1) {
    return { valid: false, errors: ['Unsupported or missing schemaVersion. Expected 1.'] };
  }
  return validateSermon(document.sermon);
}

export function assertValidDocument(document: unknown): SermonDocument {
  const result = validateDocument(document);
  if (!result.valid) throw new Error(result.errors.join('\n'));
  return document as SermonDocument;
}

function validateNode(node: unknown, path: string, errors: string[]): void {
  if (!isObject(node)) {
    errors.push(`${path} must be a node object.`);
    return;
  }
  if (typeof node.id !== 'string') errors.push(`${path}.id must be a string.`);
  if (!nodeTypes.includes(node.type as SermonNodeType)) errors.push(`${path}.type is invalid.`);
  if (typeof node.order !== 'number') errors.push(`${path}.order must be a number.`);
  if (typeof node.headline !== 'string') errors.push(`${path}.headline must be a string.`);
  if ('notes' in node && node.notes !== undefined && typeof node.notes !== 'string') {
    errors.push(`${path}.notes must be a string.`);
  }
  if (!Array.isArray(node.children)) {
    errors.push(`${path}.children must be an array.`);
    return;
  }
  if (node.children.length > maxChildren) errors.push(`${path} may not have more than three children.`);
  if (node.type === 'deep-dive' && node.children.length > 0) {
    errors.push(`${path} is a Deep Dive node and cannot have structural children.`);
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
