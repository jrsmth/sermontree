# SermonTree

SermonTree is a local-first React and TypeScript sermon preparation and preaching tool built around one fixed structure:

```text
Big Idea -> 3 Movements -> 9 Support points -> 27 Deep Dive points
```

The app has two modes:

- `Prepare`: edit the sermon title, passage, node headlines, notes, order, and structure.
- `Preach`: use progressive disclosure to drill into one branch at a time while keeping the current path visible.

## Architecture

- `src/domain`: semantic sermon types, tree manipulation, traversal, validation, and expansion helpers.
- `src/fixtures`: a complete sample sermon covering the full 1-3-9-27 structure.
- `src/persistence`: localStorage and JSON import/export.
- `src/components/prepare`: editing workflow.
- `src/components/preach`: lectern-focused preaching view, breadcrumb, tree, and notes.
- `src/tests`: pure domain and import/export tests.

Expansion state is separate from sermon data. Opening one branch in Preach mode does not mutate the sermon and does not force unrelated branches open.

## Domain Model

```ts
type Sermon = {
  id: string;
  title: string;
  passage?: string;
  root: SermonNode;
};

type SermonNode = {
  id: string;
  type: 'big-idea' | 'movement' | 'support' | 'deep-dive';
  order: number;
  headline: string;
  notes?: string;
  children: SermonNode[];
};
```

Rules enforced by the domain layer:

- A sermon has one `big-idea` root.
- A node can have at most three children.
- `deep-dive` nodes cannot have structural children.
- Children must follow `big-idea -> movement -> support -> deep-dive`.
- Notes belong inside nodes and do not create a fifth level.

## JSON Format

Exports use a stable wrapper:

```json
{
  "schemaVersion": 1,
  "sermon": {
    "id": "sample-sermon",
    "title": "Sample SermonTree Sermon",
    "passage": "John 15:1-11",
    "root": {}
  }
}
```

Imports are validated before replacing the current sermon. Invalid JSON or invalid tree structure leaves the existing sermon untouched and shows an error.

## Keyboard Shortcuts

In Preach mode:

- `Enter`: expand the selected node.
- `Right`: expand and move to the first child.
- `Left`: move to the parent.
- `Up`: previous sibling.
- `Down`: next sibling.
- `Escape`: collapse the selected node or move up one level.
- `Home`: return to the Big Idea.

## Run

```bash
npm install
npm run dev
```

## Test

```bash
npm run test
npm run build
```

## MVP Limits

There is no backend, authentication, cloud sync, collaboration, Bible API, AI generation, drag-and-drop, or presentation slideshow mode. Sermons are stored in `localStorage` and can be moved between machines with JSON export/import.

## Next Steps

- Add richer notes formatting.
- Add focused accessibility tests for Preach mode keyboard behavior.
- Add printable outline export.
- Add optional sermon timing metadata without changing domain node types.
