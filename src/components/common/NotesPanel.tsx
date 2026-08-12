import type { SermonNode } from '../../domain/sermon';

export function NotesPanel({ node }: { node?: SermonNode }) {
  const notes = node?.notes?.trim();

  return (
    <aside className="notes-panel" aria-label="Speaker notes">
      <div className="panel-heading">
        <p className="eyebrow">Speaker Notes</p>
        <h2>{node?.headline || 'Select a node'}</h2>
      </div>
      {notes ? (
        <div className="notes-copy">
          {notes.split(/\n{2,}/).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      ) : (
        <p className="muted">No notes for the selected node.</p>
      )}
    </aside>
  );
}
