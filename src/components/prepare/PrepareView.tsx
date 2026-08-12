import type { ChangeEvent } from 'react';
import type { Sermon, SermonNode } from '../../domain/sermon';
import {
  addChild,
  canHaveChildren,
  completionFor,
  moveNode,
  removeNode,
  updateNode,
} from '../../domain/tree';
import { importSermonDocument, exportSermonDocument } from '../../persistence/storage';

type PrepareViewProps = {
  sermon: Sermon;
  onChange: (sermon: Sermon) => void;
  onReset: () => void;
  onLoadSample: () => void;
  onMessage: (message: string) => void;
};

export function PrepareView({ sermon, onChange, onReset, onLoadSample, onMessage }: PrepareViewProps) {
  function updateSermonMeta(field: 'title' | 'passage' | 'preachedOn', value: string) {
    onChange({ ...sermon, [field]: value });
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(exportSermonDocument(sermon), null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeFileName(sermon.title)}.sermontree.json`;
    link.click();
    URL.revokeObjectURL(url);
    onMessage('');
  }

  function importJson(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    file.text().then((text) => {
      const result = importSermonDocument(text);
      if (result.error) {
        onMessage(result.error);
        return;
      }
      onChange(result.sermon!);
      onMessage('');
    });
    event.target.value = '';
  }

  return (
    <section className="prepare-layout">
      <div className="prepare-toolbar">
        <label>
          <span>Sermon title</span>
          <input value={sermon.title} onChange={(event) => updateSermonMeta('title', event.target.value)} />
        </label>
        <label>
          <span>Bible passage</span>
          <input value={sermon.passage ?? ''} onChange={(event) => updateSermonMeta('passage', event.target.value)} />
        </label>
        <label>
          <span>Preaching date</span>
          <input
            type="date"
            value={sermon.preachedOn ?? ''}
            onChange={(event) => updateSermonMeta('preachedOn', event.target.value)}
          />
        </label>
        <div className="toolbar-actions">
          <button type="button" onClick={exportJson}>Export JSON</button>
          <label className="file-button">
            Import JSON
            <input type="file" accept="application/json" onChange={importJson} />
          </label>
          <button type="button" onClick={onLoadSample}>Load sample</button>
          <button type="button" onClick={onReset}>Fresh sermon</button>
        </div>
      </div>

      <div className="editor-tree">
        <PrepareNode node={sermon.root} sermon={sermon} onChange={onChange} isRoot />
      </div>
    </section>
  );
}

function PrepareNode({
  node,
  sermon,
  onChange,
  isRoot = false,
}: {
  node: SermonNode;
  sermon: Sermon;
  onChange: (sermon: Sermon) => void;
  isRoot?: boolean;
}) {
  const completion = completionFor(node);
  const childCapacity = completion.possible - completion.complete;

  return (
    <article className={`prepare-node ${node.type}`}>
      <div className="prepare-node-grid">
        <label>
          <span>{labelForNode(node)}</span>
          <input
            value={node.headline}
            onChange={(event) =>
              onChange(updateNode(sermon, node.id, (current) => ({ ...current, headline: event.target.value })))
            }
          />
        </label>
        <label className="notes-editor">
          <span>Notes</span>
          <textarea
            value={node.notes ?? ''}
            rows={node.type === 'deep-dive' ? 7 : 3}
            onChange={(event) =>
              onChange(updateNode(sermon, node.id, (current) => ({ ...current, notes: event.target.value })))
            }
          />
        </label>
        <div className="node-actions">
          {canHaveChildren(node) ? (
            <button type="button" onClick={() => onChange(addChild(sermon, node.id))} disabled={childCapacity === 0}>
              Add child {completion.complete} / {completion.possible}
            </button>
          ) : null}
          {!isRoot ? (
            <>
              <button type="button" onClick={() => onChange(moveNode(sermon, node.id, -1))}>Move up</button>
              <button type="button" onClick={() => onChange(moveNode(sermon, node.id, 1))}>Move down</button>
              <button type="button" className="danger" onClick={() => onChange(removeNode(sermon, node.id))}>
                Remove
              </button>
            </>
          ) : null}
        </div>
      </div>
      {node.children.length ? (
        <div className="prepare-children">
          {node.children.map((child) => (
            <PrepareNode key={child.id} node={child} sermon={sermon} onChange={onChange} />
          ))}
        </div>
      ) : canHaveChildren(node) ? (
        <p className="completion-hint">Add up to three {childName(node.type)} beneath this node.</p>
      ) : null}
    </article>
  );
}

function labelForNode(node: SermonNode): string {
  if (node.type === 'big-idea') return 'Big Idea';
  return `${node.type.replace('-', ' ')} ${node.order + 1}`;
}

function childName(type: SermonNode['type']): string {
  if (type === 'big-idea') return 'movements';
  if (type === 'movement') return 'supporting points';
  return 'deep dive points';
}

function safeFileName(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'sermon';
}
