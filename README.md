# SermonTree

SermonTree is a local-first React and TypeScript preaching tool built around one fixed structure:

```text
one-liner -> three-points -> five-minute -> fifteen-minute
```

The app is a preaching view that uses progressive disclosure to drill into one branch at a time while keeping the current path visible.

## Architecture

- `src/domain`: semantic sermon types, tree manipulation, traversal, validation, and expansion helpers.
- `src/fixtures`: a complete sample sermon covering the full 1-3-9-27 structure.
- `src/persistence`: static sermon asset loading.
- `src/components/preach`: lectern-focused org-chart-inspired preaching view.
- `public/assets/sermons`: named sermon JSON files loaded by the front end.

Selection state is separate from sermon data. Moving through Preach mode does not mutate the sermon.

## Domain Model

```ts
type Sermon = SermonNode;

type SermonNode = {
  id: string;
  type: 'big-idea' | 'movement' | 'support' | 'deep-dive' | 'leaf';
  label: string;
  order: number;
  headline: string;
  notes?: string;
  children: SermonNode[];
};
```

Rules enforced by the domain layer:

- A sermon starts with one `one-liner` summary.
- A node can have at most three children.
- `fifteen-minute` nodes may have one keyed leaf.
- Keyed leaves are opened one card at a time to avoid revealing every leaf at once.
- Children follow the normalized source sequence: `one-liner -> three-points -> five-minute -> fifteen-minute -> leaf`.

## JSON Format

Sermon assets use the source shape:

```json
{
  "id": 1,
  "date": "23-08-26",
  "title": "We Have Value",
  "passage": {
    "book": "Matthew",
    "chapter": 18,
    "verses": [14, 18],
    "summary": "Parable of the Lost Sheep"
  },
  "one-liner": "I am a lost sheep, whom God has found",
  "three-points": {
    "a:personal-need": "I had strayed from God",
    "b:processing": "God is a shepherd, calling us back to Him",
    "c:application": "You can follow His voice back to the fold"
  },
  "fifteen-minute": {},
  "leaves": {
    "b-1-1": "Let's turn our focus back to the text."
  }
}
```

Assets are validated before replacing the current sermon. Invalid JSON or invalid tree structure leaves the existing sermon untouched and shows an error.

## Sermon Assets

Drop sermon configuration files into:

```text
public/assets/sermons/
```

Then add the filename to `sermonAssets` in `src/persistence/assets.ts`. The browser cannot enumerate `public` folders directly, so the app keeps a tiny static list in code rather than using a manifest file.

## Keyboard Shortcuts

In Preach mode:

- `Enter`: move to the first child.
- `Right`: move to the first child.
- `Left`: move to the parent.
- `Up`: previous sibling.
- `Down`: next sibling.
- `Escape`: move up one level.
- `Home`: return to the one-line summary.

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

There is no backend, authentication, cloud sync, collaboration, Bible API, AI generation, drag-and-drop, presentation slideshow mode, editing workflow, or automated test suite. Sermons are loaded from named static asset files.

## Next Steps

- Add focused accessibility tests for Preach mode keyboard behavior.
- Add printable outline export.
