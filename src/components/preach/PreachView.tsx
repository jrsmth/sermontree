import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Breadcrumb } from '../common/Breadcrumb';
import { NotesPanel } from '../common/NotesPanel';
import { nodeTypeLabels, type Sermon, type SermonNode } from '../../domain/sermon';
import { findNode, findParent, findPath, numberingForPath } from '../../domain/tree';

export function PreachView({ sermon }: { sermon: Sermon }) {
  const [selectedId, setSelectedId] = useState(sermon.root.id);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set([sermon.root.id]));
  const selectedNode = findNode(sermon.root, selectedId) ?? sermon.root;
  const path = findPath(sermon.root, selectedNode.id);
  const activeLevel = path[path.length - 1] ?? sermon.root;
  const nodeRefs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    setSelectedId(sermon.root.id);
    setExpandedIds(new Set([sermon.root.id]));
  }, [sermon.id, sermon.root.id]);

  useEffect(() => {
    nodeRefs.current.get(selectedNode.id)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [selectedNode.id, expandedIds]);

  const visibleColumns = useMemo(() => buildVisibleColumns(sermon.root, expandedIds, selectedNode.id), [
    sermon.root,
    expandedIds,
    selectedNode.id,
  ]);

  function selectNode(nodeId: string) {
    setSelectedId(nodeId);
  }

  function expand(nodeId: string) {
    setExpandedIds((current) => new Set(current).add(nodeId));
  }

  function collapse(nodeId: string) {
    setExpandedIds((current) => {
      const next = new Set(current);
      removeDescendants(findNode(sermon.root, nodeId), next);
      next.delete(nodeId);
      next.add(sermon.root.id);
      return next;
    });
  }

  function returnTo(nodeId: string) {
    const targetPath = findPath(sermon.root, nodeId);
    setSelectedId(nodeId);
    setExpandedIds(new Set(targetPath.slice(0, -1).map((node) => node.id).concat(sermon.root.id)));
  }

  function handleKeyDown(event: KeyboardEvent) {
    const parent = findParent(sermon.root, selectedNode.id);
    const siblings = parent?.children ?? [sermon.root];
    const siblingIndex = siblings.findIndex((node) => node.id === selectedNode.id);

    if (event.key === 'Enter') {
      event.preventDefault();
      if (selectedNode.children.length) expand(selectedNode.id);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (selectedNode.children.length) {
        expand(selectedNode.id);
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
      if (expandedIds.has(selectedNode.id)) collapse(selectedNode.id);
      else if (parent) setSelectedId(parent.id);
    }
    if (event.key === 'Home') {
      event.preventDefault();
      returnTo(sermon.root.id);
    }
  }

  return (
    <section className="preach-layout" onKeyDown={handleKeyDown}>
      <div className="preach-main">
        <div className="preach-toolbar">
          <Breadcrumb path={path} onSelect={returnTo} />
          <div className="toolbar-actions">
            <button type="button" onClick={() => returnTo(sermon.root.id)}>Big Idea</button>
            <button type="button" onClick={() => collapse(activeLevel.id)}>Collapse</button>
          </div>
        </div>

        <div className="tree-stage" role="tree" aria-label="Sermon structure">
          <svg className="tree-connectors" aria-hidden="true">
            {visibleColumns.slice(1).flatMap((column, columnIndex) =>
              column.map((node, rowIndex) => (
                <line
                  key={`${node.id}-${columnIndex}-${rowIndex}`}
                  x1={`${(columnIndex + 0.58) * (100 / visibleColumns.length)}%`}
                  y1="50%"
                  x2={`${(columnIndex + 1.05) * (100 / visibleColumns.length)}%`}
                  y2={`${((rowIndex + 1) / (column.length + 1)) * 100}%`}
                />
              )),
            )}
          </svg>
          {visibleColumns.map((column, columnIndex) => (
            <div className="tree-column" key={columnIndex}>
              {column.map((node) => {
                const nodePath = findPath(sermon.root, node.id);
                const isAncestor = path.some((pathNode) => pathNode.id === node.id) && node.id !== selectedNode.id;
                const isCurrent = node.id === selectedNode.id;
                return (
                  <button
                    key={node.id}
                    ref={(element) => {
                      if (element) nodeRefs.current.set(node.id, element);
                    }}
                    className={`preach-node ${node.type} ${isCurrent ? 'current' : ''} ${isAncestor ? 'ancestor' : ''}`}
                    role="treeitem"
                    aria-selected={isCurrent}
                    tabIndex={isCurrent ? 0 : -1}
                    onFocus={() => selectNode(node.id)}
                    onClick={() => {
                      selectNode(node.id);
                      if (node.children.length) expand(node.id);
                    }}
                  >
                    <span className="node-meta">{nodeTypeLabels[node.type]} {numberingForPath(nodePath)}</span>
                    <strong>{node.headline || 'Untitled node'}</strong>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <NotesPanel node={selectedNode} />
    </section>
  );
}

function buildVisibleColumns(root: SermonNode, expandedIds: Set<string>, selectedId: string): SermonNode[][] {
  const path = findPath(root, selectedId);
  const columns: SermonNode[][] = [[root]];

  path.forEach((node) => {
    if (expandedIds.has(node.id) && node.children.length) {
      columns.push(node.children);
    }
  });

  if (columns.length === 1 && root.children.length) columns.push(root.children);
  return columns;
}

function removeDescendants(node: SermonNode | undefined, expandedIds: Set<string>) {
  if (!node) return;
  node.children.forEach((child) => {
    expandedIds.delete(child.id);
    removeDescendants(child, expandedIds);
  });
}
