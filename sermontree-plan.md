# Codex One-Shot Prompt — Build SermonTree

Build a new application called **SermonTree**.

## Product vision

SermonTree is a local-first sermon preparation and preaching tool based around **progressive disclosure**.

A preacher prepares the same sermon at increasing levels of detail:

1. **Big Idea** — one-sentence summary
2. **Movement** — three headline points
3. **Support** — each movement has three supporting points, giving nine total
4. **Deep Dive** — each support point has three detailed points, giving 27 total

The resulting structure is:

```text
1 → 3 → 9 → 27
```

The 27 Deep Dive nodes are structural leaves. They may contain arbitrarily detailed speaker notes, but those notes do **not** create further tree nodes.

The core product principle is:

> The preacher should see only as much detail as is useful at that moment, while always retaining their place within the overall sermon.

This is **not** intended to be a generic mind-mapping application. It is an opinionated preaching interface built around this particular tree structure.

The primary acceptance test is:

> I should be able to stand at a lectern with my laptop, see my three headline points, drill into any one of them when I need more help, reach detailed speaking notes within seconds, and then effortlessly return to the surface of the sermon without losing my place.

---

## Technology

Create this as a modern **React + TypeScript** application.

Use ordinary HTML components for sermon nodes and SVG for connector lines rather than rendering sermon text into an HTML Canvas.

The interface may feel canvas-like, but the actual sermon content should remain DOM content so that:

- typography is crisp
- text remains selectable
- accessibility is strong
- keyboard navigation is straightforward
- scrolling behaves naturally
- responsive layout is easier

Keep the application **local-first**.

For the MVP:

- no backend
- no authentication
- no database
- no cloud synchronisation
- no AI features
- no collaboration

Persist the current sermon to `localStorage`.

Support JSON import/export so sermons are portable.

If the repository is empty, scaffold an appropriate React + TypeScript application using a lightweight modern build setup.

---

# Domain model

Introduce an explicit domain model rather than coupling the sermon tree directly to rendering state.

A `Sermon` should contain at least:

```ts
type Sermon = {
  id: string;
  title: string;
  passage?: string;
  root: SermonNode;
};
```

A `SermonNode` should contain at least:

```ts
type SermonNode = {
  id: string;
  type: SermonNodeType;
  order: number;
  headline: string;
  notes?: string;
  children: SermonNode[];
};
```

Use semantic node types:

```ts
type SermonNodeType =
  | 'big-idea'
  | 'movement'
  | 'support'
  | 'deep-dive';
```

Do **not** use timing labels such as `1-minute`, `5-minute`, or `15-minute` as domain types. Those timings describe how much material a preacher may choose to expose, not what the nodes fundamentally are.

The hierarchy is fixed:

```text
big-idea
└── movement
    └── support
        └── deep-dive
```

Rules:

- A sermon has exactly one `big-idea` root node.
- A structural node may have between 0 and 3 children while editing.
- A node may never have more than 3 children.
- `deep-dive` nodes cannot have structural children.
- Detailed speaking notes belong to nodes, especially Deep Dive nodes.
- Notes do not create another structural level.
- The maximum complete tree is:
  - 1 Big Idea
  - 3 Movements
  - 9 Support nodes
  - 27 Deep Dive nodes

Keep tree validation and tree-manipulation logic separate from rendering components.

---

# Product modes

The application should have two clear modes:

1. **Prepare**
2. **Preach**

Both modes operate on the same sermon data.

---

# Prepare mode

Create a sermon editor for constructing and refining the tree.

The user should be able to:

- create a sermon
- edit sermon title
- edit Bible passage/reference
- edit the Big Idea
- add children beneath applicable nodes
- edit node headlines
- remove nodes
- reorder siblings
- edit detailed notes
- see how complete each branch is
- persist edits automatically
- import sermon JSON
- export sermon JSON

A branch should visibly communicate incomplete structure where helpful, for example:

```text
2 / 3
```

or

```text
Add third supporting point
```

Do not make the editor visually elaborate initially.

Correct tree manipulation and a clear preparation workflow are more important than elaborate styling or drag-and-drop behaviour.

Avoid introducing complex drag-and-drop unless it clearly improves the MVP. Simple reorder controls are acceptable.

---

# Preach mode

Create a separate, distraction-free **Preach** view.

This is the primary product experience.

The opening state should prominently show:

- sermon title
- Bible passage
- Big Idea
- three Movement nodes

Do **not** display all 27 Deep Dive nodes by default.

Use progressive disclosure.

For example:

```text
                         BIG IDEA
                             │
              ┌──────────────┼──────────────┐
              │              │              │
          MOVEMENT 1     MOVEMENT 2     MOVEMENT 3
```

If the preacher opens Movement 2:

```text
          Movement 1     MOVEMENT 2     Movement 3
                             │
                    ┌────────┼────────┐
                    │        │        │
                   2.1      2.2      2.3
```

If they then open 2.2:

```text
                    Movement 2
                        │
                       2.2
                        │
                ┌───────┼───────┐
                │       │       │
              2.2.1   2.2.2   2.2.3
```

Unrelated branches should remain collapsed.

The user must be able to drill deeply down one branch without expanding the entire sermon.

Selecting a Deep Dive node should expose its detailed speaker notes in a readable notes area while preserving structural context.

---

# Orientation and current path

A preacher must never become lost after drilling into the tree.

Always provide an obvious representation of the current location, such as:

```text
Big Idea › Movement 2 › Support 2.2 › Deep Dive 2.2.2
```

This may be implemented as a breadcrumb, current-path bar, highlighted ancestor chain, or a combination.

The interface should clearly distinguish:

- ancestors
- current node
- siblings
- currently revealed children

The user should be able to return upwards through the hierarchy easily.

Provide a simple mechanism to collapse descendants and return to a higher-level overview.

---

# Keyboard navigation

Treat keyboard operation as a **core feature**, not an enhancement.

The preacher should be able to operate SermonTree from a lectern without relying on precise mouse or trackpad interaction.

Implement an intuitive keyboard model broadly along these lines:

- `Enter` — select or expand the current node
- `←` — move to parent
- `→` — expand / move to first child
- `↑` — previous sibling
- `↓` — next sibling
- `Escape` — collapse or return one level
- `Home` — return focus to the Big Idea

Exact details may be adjusted if a more coherent navigation model emerges, but preserve the underlying intent.

Requirements:

- provide visible keyboard focus
- automatically keep the active node comfortably within the viewport
- avoid focus jumping unpredictably when branches expand or collapse
- make Preach mode fully usable without a mouse

---

# Visual tree

Create reusable components with clear responsibilities.

Possible component structure:

```text
SermonApp
├── PrepareView
├── PreachView
│   ├── PreachToolbar
│   ├── Breadcrumb
│   ├── SermonTree
│   │   ├── SermonNode
│   │   └── TreeConnector
│   └── NotesPanel
```

These names are suggestions rather than strict requirements.

Use:

- regular HTML cards/components for sermon nodes
- SVG paths or lines for relationships between nodes

Do not introduce a large graph visualisation or mind-map dependency unless it provides substantial value.

This is a highly constrained tree with a known maximum branching factor and depth, so a custom layout should remain manageable.

---

# Visual design principles

The interface should feel like a calm preaching tool rather than a developer graph visualiser.

Prioritise:

- large readable typography
- generous spacing
- low visual noise
- obvious hierarchy
- clear selected state
- clear focused state
- laptop landscape layout
- excellent readability from normal lectern distance
- restrained animation
- fast transition between levels

The current branch should feel prominent without making collapsed sermon context disappear entirely.

If straightforward, support both light and dark presentation.

Respect `prefers-reduced-motion`.

Do not over-design the MVP.

---

# Progressive disclosure behaviour

The following principle should shape both state management and rendering:

> More detail is revealed locally when requested rather than globally.

Expansion state should therefore be independent of sermon structure.

For example, opening:

```text
Movement 2 → Support 2.2 → Deep Dive
```

must not require opening:

```text
Movement 1
Movement 3
Support 2.1
Support 2.3
```

Keep UI expansion state separate from the sermon domain model wherever practical.

---

# Notes panel

Detailed notes should be easy to consult while preaching.

When a node with notes is selected, display those notes in a clear reading area.

The Notes panel should:

- use highly readable typography
- support normal paragraph text
- support simple formatting
- scroll independently if necessary
- avoid obscuring the current structural path
- remain usable on a standard laptop screen

Markdown support is acceptable and preferred if simple to implement.

Do not turn notes into another visual tree level.

---

# Sermon timing concept

The application may communicate the relationship between depth and likely speaking duration:

- Big Idea — summary
- Movements — approximately 1-minute overview
- Support — approximately 5-minute outline
- Deep Dive — approximately 15-minute material

However, these timings should remain presentation metadata or explanatory UI, not core domain types.

The semantic model should remain reusable for sermons of different actual lengths.

---

# Persistence

Persist the currently edited sermon locally.

Use `localStorage` for the MVP.

Requirements:

- auto-save sermon changes
- restore the sermon after reload
- handle missing/corrupt stored data gracefully
- provide a way to reset or create a fresh sermon

---

# JSON import/export

Define a stable, human-readable JSON format for sermons.

Export should preserve the complete structure and notes.

Import should validate incoming data before replacing current state.

If validation fails:

- do not corrupt the existing sermon
- show a useful error to the user

Document the JSON format.

If helpful, include a simple schema version:

```json
{
  "schemaVersion": 1,
  "sermon": {}
}
```

---

# Sample sermon

Include a complete sample fixture exercising:

```text
1 → 3 → 9 → 27
```

Use generic placeholder sermon content rather than spending development effort creating realistic theological material.

The fixture exists to exercise:

- rendering
- expansion
- keyboard navigation
- import/export
- editing
- maximum tree depth

---

# Testing

Add automated tests for important domain behaviour.

At minimum test:

1. A sermon has exactly one Big Idea.
2. No node can have more than three structural children.
3. Deep Dive nodes cannot have structural children.
4. Child node types follow the expected hierarchy.
5. The maximum complete tree contains:
   - 1 Big Idea
   - 3 Movements
   - 9 Support nodes
   - 27 Deep Dive nodes
6. Expanding one branch does not require unrelated branches to expand.
7. JSON export/import preserves sermon structure and notes.
8. Invalid imported data is rejected safely.

Where practical, test keyboard navigation behaviour as well.

Prefer testing pure tree/domain utilities thoroughly rather than over-coupling tests to implementation details.

---

# Architecture

Keep the implementation intentionally straightforward.

A reasonable structure might resemble:

```text
src/
├── components/
│   ├── sermon-tree/
│   ├── prepare/
│   └── preach/
├── domain/
│   ├── sermon.ts
│   ├── tree.ts
│   └── validation.ts
├── hooks/
├── persistence/
├── fixtures/
├── styles/
└── tests/
```

This is illustrative rather than mandatory.

Important architectural principles:

- separate domain state from UI expansion state
- separate persistence from rendering
- keep components small
- prefer pure tree utilities
- avoid premature abstractions
- avoid adding infrastructure not needed for the MVP

---

# Scope discipline

Do **not** add:

- user accounts
- online sermon libraries
- church-management features
- AI sermon generation
- Bible APIs
- cloud infrastructure
- realtime collaboration
- complicated canvas engines
- generic mind-map tooling
- presentation/slideshow functionality
- rich document-management systems
- unnecessary state-management frameworks

These may become future features.

The objective is to make the core SermonTree interaction exceptionally good.

---

# Characterisation requirements

Treat the following behaviours as defining requirements:

> A sermon always has one Big Idea.

> Every structural node may contain at most three children.

> The structural tree ends at 27 Deep Dive points.

> Detailed prose belongs inside nodes and does not create another tree level.

> Opening a node reveals more information without forcing unrelated branches to open.

> Higher-level sermon context remains understandable while drilling down.

> A preacher can move from the surface to the deepest notes and back using only the keyboard.

> Detailed material is available on demand rather than permanently occupying the screen.

> Preach mode prioritises readability and orientation over editing controls.

These should guide design decisions whenever implementation details are ambiguous.

---

# Delivery order

Work through the implementation in this order:

1. Inspect the repository.
2. Scaffold the React + TypeScript application if needed.
3. Establish the domain model.
4. Implement tree validation/manipulation utilities.
5. Add domain tests.
6. Create a complete sample `1 → 3 → 9 → 27` sermon.
7. Implement basic tree rendering.
8. Implement independent progressive expand/collapse state.
9. Implement selection and current-path behaviour.
10. Implement notes display.
11. Implement keyboard navigation.
12. Implement Prepare mode.
13. Implement local persistence.
14. Implement JSON import/export.
15. Refine the Preach view for readability and lectern use.
16. Run tests and address regressions.
17. Document the resulting architecture and usage.

Do not spend significant time polishing aesthetics until the core tree interactions work correctly.

---

# Completion criteria

Before considering the task complete, verify that:

- the application builds cleanly
- automated tests pass
- a complete 27-leaf sermon can be represented
- the editor can create and change the structure safely
- refresh does not lose the sermon
- import/export works
- Preach mode initially shows the high-level sermon rather than all detail
- individual branches can be opened independently
- current location is always clear
- speaker notes can be reached quickly
- the tree can be navigated with the keyboard
- the preacher can return from a Deep Dive to the Big Idea without confusion

Finally, add concise project documentation covering:

- architecture
- domain model
- sermon JSON format
- keyboard shortcuts
- how to run the project
- how to run the tests
- deliberate MVP limitations
- sensible next steps

When implementation choices are ambiguous, optimise for the real-world lectern experience rather than generic graph-editor flexibility.
