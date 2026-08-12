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
- `src/persistence`: localStorage, JSON import/export, and static sermon asset loading.
- `src/components/prepare`: editing workflow.
- `src/components/preach`: lectern-focused preaching view, breadcrumb, tree, and notes.
- `public/assets/sermons`: named sermon JSON files and the manifest used by the front end.

Expansion state is separate from sermon data. Opening one branch in Preach mode does not mutate the sermon and does not force unrelated branches open.

## Domain Model

```ts
type Sermon = {
  id: string;
  title: string;
  passage?: string;
  preachedOn?: string;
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

Exports and sermon assets use a stable wrapper:

```json
{
  "schemaVersion": 1,
  "sermon": {
    "id": "matthew-18-10-14-2026-08-23",
    "title": "The Shepherd Who Searches",
    "passage": "Matthew 18:10-14",
    "preachedOn": "2026-08-23",
    "root": {}
  }
}
```

Imports are validated before replacing the current sermon. Invalid JSON or invalid tree structure leaves the existing sermon untouched and shows an error.

## Sermon Assets

Drop sermon configuration files into:

```text
public/assets/sermons/
```

Then list them in:

```text
public/assets/sermons/manifest.json
```

Example manifest entry:

```json
{
  "id": "matthew-18-10-14-2026-08-23",
  "title": "The Shepherd Who Searches",
  "passage": "Matthew 18:10-14",
  "preachedOn": "2026-08-23",
  "file": "matthew-18-10-14-2026-08-23.json"
}
```

The app loads this manifest into the sermon picker in the header. Browsers cannot automatically enumerate files in a folder, so the manifest is the explicit index.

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

## Build

```bash
npm run build
```

## MVP Limits

There is no backend, authentication, cloud sync, collaboration, Bible API, AI generation, drag-and-drop, presentation slideshow mode, or automated test suite. Sermons are stored in `localStorage`, can be moved between machines with JSON export/import, and can be loaded from named static asset files.

## Next Steps

- Add richer notes formatting.
- Add focused accessibility tests for Preach mode keyboard behavior.
- Add printable outline export.
- Add optional sermon timing metadata without changing domain node types.
