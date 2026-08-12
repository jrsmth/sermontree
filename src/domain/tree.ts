import type { SermonNode } from './sermon';

export const maxChildren = 3;

export function findNode(node: SermonNode, id: string): SermonNode | undefined {
  if (node.id === id) return node;
  for (const child of node.children) {
    const match = findNode(child, id);
    if (match) return match;
  }
  return undefined;
}

export function findPath(node: SermonNode, id: string, path: SermonNode[] = []): SermonNode[] {
  const nextPath = [...path, node];
  if (node.id === id) return nextPath;
  for (const child of node.children) {
    const match = findPath(child, id, nextPath);
    if (match.length) return match;
  }
  return [];
}

export function findParent(root: SermonNode, id: string): SermonNode | undefined {
  for (const child of root.children) {
    if (child.id === id) return root;
    const match = findParent(child, id);
    if (match) return match;
  }
  return undefined;
}

export function numberingForPath(path: SermonNode[]): string {
  const numbers = path
    .filter((node) => node.type !== 'big-idea')
    .map((node) => node.order + 1);
  return numbers.length ? numbers.join('.') : '1';
}
