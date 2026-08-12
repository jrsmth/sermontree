import {
  childTypeByParent,
  nodeTypeDepth,
  type Sermon,
  type SermonNode,
  type SermonNodeType,
} from './sermon';

export const maxChildren = 3;

export function createId(prefix = 'node'): string {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
}

export function createNode(type: SermonNodeType, order = 0, headline = ''): SermonNode {
  return {
    id: createId(type),
    type,
    order,
    headline,
    notes: '',
    children: [],
  };
}

export function createBlankSermon(): Sermon {
  return {
    id: createId('sermon'),
    title: 'Untitled Sermon',
    passage: '',
    preachedOn: '',
    root: {
      id: createId('big-idea'),
      type: 'big-idea',
      order: 0,
      headline: 'State the sermon in one clear sentence',
      notes: '',
      children: [],
    },
  };
}

export function cloneSermon(sermon: Sermon): Sermon {
  return structuredClone(sermon);
}

export function traverseNodes(node: SermonNode, visit: (node: SermonNode) => void): void {
  visit(node);
  node.children.forEach((child) => traverseNodes(child, visit));
}

export function countTypes(sermon: Sermon): Record<SermonNodeType, number> {
  const counts: Record<SermonNodeType, number> = {
    'big-idea': 0,
    movement: 0,
    support: 0,
    'deep-dive': 0,
  };
  traverseNodes(sermon.root, (node) => {
    counts[node.type] += 1;
  });
  return counts;
}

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

export function updateNode(
  sermon: Sermon,
  nodeId: string,
  updater: (node: SermonNode) => SermonNode,
): Sermon {
  const update = (node: SermonNode): SermonNode => {
    if (node.id === nodeId) return updater(node);
    return { ...node, children: node.children.map(update) };
  };
  return { ...sermon, root: update(sermon.root) };
}

export function addChild(sermon: Sermon, parentId: string): Sermon {
  return updateNode(sermon, parentId, (parent) => {
    const childType = childTypeByParent[parent.type];
    if (!childType || parent.children.length >= maxChildren) return parent;
    const child = createNode(childType, parent.children.length, defaultHeadline(childType, parent.children.length));
    return { ...parent, children: normalizeOrders([...parent.children, child]) };
  });
}

export function removeNode(sermon: Sermon, nodeId: string): Sermon {
  if (sermon.root.id === nodeId) return sermon;
  const remove = (node: SermonNode): SermonNode => ({
    ...node,
    children: normalizeOrders(node.children.filter((child) => child.id !== nodeId).map(remove)),
  });
  return { ...sermon, root: remove(sermon.root) };
}

export function moveNode(sermon: Sermon, nodeId: string, direction: -1 | 1): Sermon {
  const move = (node: SermonNode): SermonNode => {
    const index = node.children.findIndex((child) => child.id === nodeId);
    if (index !== -1) {
      const target = index + direction;
      if (target < 0 || target >= node.children.length) return node;
      const children = [...node.children];
      [children[index], children[target]] = [children[target], children[index]];
      return { ...node, children: normalizeOrders(children) };
    }
    return { ...node, children: node.children.map(move) };
  };
  return { ...sermon, root: move(sermon.root) };
}

export function normalizeOrders(children: SermonNode[]): SermonNode[] {
  return children.map((child, index) => ({ ...child, order: index }));
}

export function completionFor(node: SermonNode): { complete: number; possible: number } {
  if (node.type === 'deep-dive') return { complete: 1, possible: 1 };
  return { complete: node.children.length, possible: maxChildren };
}

export function numberingForPath(path: SermonNode[]): string {
  const numbers = path
    .filter((node) => node.type !== 'big-idea')
    .map((node) => node.order + 1);
  return numbers.length ? numbers.join('.') : '1';
}

export function visiblePreachIds(root: SermonNode, expandedIds: Set<string>): string[] {
  const ids: string[] = [];
  const visit = (node: SermonNode) => {
    ids.push(node.id);
    if (expandedIds.has(node.id)) {
      node.children.forEach(visit);
    }
  };
  visit(root);
  return ids;
}

export function nextType(type: SermonNodeType): SermonNodeType | undefined {
  return childTypeByParent[type];
}

export function canHaveChildren(node: SermonNode): boolean {
  return nodeTypeDepth[node.type] < 3;
}

function defaultHeadline(type: SermonNodeType, order: number): string {
  const number = order + 1;
  if (type === 'movement') return `Movement ${number}`;
  if (type === 'support') return `Supporting point ${number}`;
  return `Detailed point ${number}`;
}
