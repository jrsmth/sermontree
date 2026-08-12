import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { hierarchy, tree, type HierarchyPointNode } from 'd3-hierarchy';
import type { Sermon, SermonNode } from '../../domain/sermon';
import { findNode, findParent, findPath, numberingForPath } from '../../domain/tree';

type CanvasNode = {
  node: SermonNode;
  skeleton: boolean;
};

type CanvasTreeNode = CanvasNode & {
  children?: CanvasTreeNode[];
};

type LayoutNode = HierarchyPointNode<CanvasNode>;

const nodeWidth = 260;
const nodeHeight = 112;
const nodeGapX = 90;
const nodeGapY = 12;
const canvasPadding = 32;

export function PreachView({ sermon }: { sermon: Sermon }) {
  const [selectedId, setSelectedId] = useState(sermon.id);
  const selectedNode = findNode(sermon, selectedId) ?? sermon;
  const path = findPath(sermon, selectedNode.id);
  const nodeRefs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    setSelectedId(sermon.id);
  }, [sermon.id]);

  useEffect(() => {
    nodeRefs.current.get(selectedNode.id)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [selectedNode.id]);

  const layout = useMemo(() => buildCanvasLayout(sermon, selectedNode.id), [sermon, selectedNode.id]);

  function selectNode(nodeId: string) {
    setSelectedId(nodeId);
  }

  function handleKeyDown(event: KeyboardEvent) {
    const parent = findParent(sermon, selectedNode.id);
    const siblings = parent?.children ?? [sermon];
    const siblingIndex = siblings.findIndex((node) => node.id === selectedNode.id);

    if (event.key === 'Enter') {
      event.preventDefault();
      if (selectedNode.children.length) setSelectedId(selectedNode.children[0].id);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (selectedNode.children.length) {
        setSelectedId(selectedNode.children[0].id);
      }
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (parent) setSelectedId(parent.id);
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (siblingIndex > 0) setSelectedId(siblings[siblingIndex - 1].id);
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (siblingIndex < siblings.length - 1) setSelectedId(siblings[siblingIndex + 1].id);
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      if (parent) setSelectedId(parent.id);
    }
    if (event.key === 'Home') {
      event.preventDefault();
      setSelectedId(sermon.id);
    }
  }

  return (
    <section className="preach-layout" onKeyDown={handleKeyDown}>
      <div className="preach-main">
        <div className="tree-stage" role="tree" aria-label="Sermon structure">
          <div className="tree-canvas" style={{ width: layout.width, height: layout.height }}>
            <svg className="tree-links" width={layout.width} height={layout.height} aria-hidden="true">
              {layout.links.map((link) => (
                <path key={`${link.source.data.node.id}-${link.target.data.node.id}`} d={linkPath(link.source, link.target)} />
              ))}
            </svg>
            {layout.nodes.map((layoutNode) => {
              const { node, skeleton } = layoutNode.data;
              const nodePath = findPath(sermon, node.id);
              const isAncestor = path.some((pathNode) => pathNode.id === node.id) && node.id !== selectedNode.id;
              const isCurrent = node.id === selectedNode.id;
              return (
                <button
                  key={node.id}
                  ref={(element) => {
                    if (element) nodeRefs.current.set(node.id, element);
                  }}
                  className={`preach-node ${node.type} ${isCurrent ? 'current' : ''} ${isAncestor ? 'ancestor' : ''} ${
                    skeleton ? 'skeleton' : ''
                  }`}
                  style={{
                    left: layoutNode.y + canvasPadding,
                    top: layoutNode.x + canvasPadding,
                  }}
                  role="treeitem"
                  aria-selected={isCurrent}
                  tabIndex={isCurrent ? 0 : -1}
                  onFocus={() => selectNode(node.id)}
                  onClick={() => selectNode(node.id)}
                >
                  <span className="node-meta">{metaForNode(node, nodePath)}</span>
                  {skeleton && node.type === 'leaf' ? (
                    <span className="leaf-skeleton-icon" aria-hidden="true" />
                  ) : skeleton ? (
                    <span className="skeleton-lines" aria-hidden="true">
                      <span />
                      <span />
                    </span>
                  ) : (
                    <strong>{node.headline}</strong>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function buildCanvasLayout(root: SermonNode, selectedId: string) {
  const source = hierarchy(buildCanvasTree(root, selectedId));
  const layoutRoot = tree<CanvasNode>().nodeSize([nodeHeight + nodeGapY, nodeWidth + nodeGapX])(source);
  const nodes = layoutRoot.descendants();
  compactDepthColumns(nodes);
  const maxX = Math.max(...nodes.map((node) => node.x));
  const maxY = Math.max(...nodes.map((node) => node.y));

  return {
    nodes,
    links: layoutRoot.links(),
    width: maxY + nodeWidth + canvasPadding * 2,
    height: maxX + nodeHeight + canvasPadding * 2,
  };
}

function compactDepthColumns(nodes: LayoutNode[]) {
  const columns = new Map<number, LayoutNode[]>();

  nodes.forEach((node) => {
    const column = columns.get(node.depth) ?? [];
    column.push(node);
    columns.set(node.depth, column);
  });

  columns.forEach((column, depth) => {
    column.forEach((node, index) => {
      node.x = index * (nodeHeight + nodeGapY);
      node.y = depth * (nodeWidth + nodeGapX);
    });
  });
}

function buildCanvasTree(root: SermonNode, selectedId: string): CanvasTreeNode {
  const path = findPath(root, selectedId);
  const pathIds = new Set(path.map((node) => node.id));
  const selectedNode = path[path.length - 1] ?? root;
  const selectedLevel = selectedNode.type === 'leaf' ? 'deep-dive' : selectedNode.type;
  const contentIds = new Set([root.id]);

  path.slice(1).forEach((node) => {
    const parent = findParent(root, node.id);
    parent?.children.forEach((sibling) => contentIds.add(sibling.id));
  });

  collectNodesAtType(root, selectedLevel).forEach((node) => contentIds.add(node.id));
  if (selectedNode.type === 'leaf') contentIds.add(selectedNode.id);

  function visit(node: SermonNode, forceTraverse: boolean): CanvasTreeNode {
    const skeleton = !contentIds.has(node.id);
    const showChildren = pathIds.has(node.id) || forceTraverse || contentIds.has(node.id);
    return {
      node,
      skeleton,
      children: showChildren ? node.children.map((child) => visit(child, forceTraverse || !pathIds.has(node.id))) : [],
    };
  }

  return visit(root, false);
}

function collectNodesAtType(root: SermonNode, type: SermonNode['type']): SermonNode[] {
  const matches: SermonNode[] = [];

  function visit(node: SermonNode) {
    if (node.type === type) matches.push(node);
    node.children.forEach(visit);
  }

  visit(root);
  return matches;
}

function linkPath(source: LayoutNode, target: LayoutNode): string {
  const startX = source.y + canvasPadding + nodeWidth;
  const startY = source.x + canvasPadding + nodeHeight / 2;
  const endX = target.y + canvasPadding;
  const endY = target.x + canvasPadding + nodeHeight / 2;
  const midX = (startX + endX) / 2;
  return `M${startX},${startY} C${midX},${startY} ${midX},${endY} ${endX},${endY}`;
}

function metaForNode(node: SermonNode, path: SermonNode[]): string {
  if (node.type === 'big-idea') return node.label;
  if (node.type === 'movement') return node.label;
  if (node.type === 'leaf') return node.label;
  return node.code || numberingForPath(path);
}
