# API reference

This page lists the public exports of `@linearbits/runtime`, grouped by what you use them for. It describes the source on `main`. An installed version can differ, so treat the declarations in `node_modules/@linearbits/runtime/dist/` as the reference for your copy.

New here? Start with the [example in the README](../README.md#build-a-visualization), then read [how the parts fit together](ARCHITECTURE.md).

- [Entry points](#entry-points)
- [Frames and moves](#frames-and-moves)
- [Record a trace](#record-a-trace)
- [Specialized recorders](#specialized-recorders)
- [Play it back](#play-it-back)
- [Boards](#boards)
- [Styling the boards](#styling-the-boards)
- [Graph layouts](#graph-layouts)
- [Stage, rail and stats](#stage-rail-and-stats)
- [Inspectors](#inspectors)
- [Plugins](#plugins)
- [Teaching panels](#teaching-panels)
- [Code pieces](#code-pieces)
- [Effects](#effects)
- [Safe recording limits](#safe-recording-limits)
- [Small helpers](#small-helpers)

## Entry points

Everything below is exported from `@linearbits/runtime` unless a section names another path. The narrower paths let you import one concern, for example types in a script that never renders.

| Import path | Contents |
| --- | --- |
| `@linearbits/runtime` | All public exports except the [recording limits](#safe-recording-limits) |
| `@linearbits/runtime/core/types` | Frames, plugins, quizzes and canvas modes |
| `@linearbits/runtime/core/usePlayer` | `usePlayer` and the `Player` type |
| `@linearbits/runtime/core/effectTypes` | `defineEffect`, `EffectPlugin`, `EffectCategory` and `InputBuilderKind` |
| `@linearbits/runtime/core/recordFrames` | `recordBoundedFrames`, `snapshotState` and the two limits |
| `@linearbits/runtime/core/retainedBytes` | `estimateRetainedBytes` |
| `@linearbits/runtime/board` | The board components |
| `@linearbits/runtime/viz` | The same exports as `@linearbits/runtime/board` |
| `@linearbits/runtime/effects` | The effect registry and `@linearbits/runtime/core/effectTypes` |
| `@linearbits/runtime/loader` | The `AnimationMeta` and `ProblemMeta` types |

The package has `import` and `types` conditions only, so `require()` does not work. A third condition, `linearbits-source`, points at the TypeScript source for tools inside the LinearBits workspace.

## Frames and moves

A trace is an array of frames. Each frame pairs a description of the step with a snapshot of the data.

```ts
type Tone = 'default' | 'good' | 'bad';

interface Move {
  type: string;     // a short label such as 'SWAP'
  note: string;     // a compact detail such as 'j=2'
  caption: string;  // a sentence for the learner
  team?: number;
  tone?: Tone;
}

interface Frame<S = unknown> {
  move: Move;
  state: S;
}
```

## Record a trace

### `createRecorder`

```ts
function createRecorder<S>(
  makeBaseState: () => S,
  options?: { merge?: (base: S, partial: Partial<S>) => S },
): Recorder<S>;
```

| Member of `Recorder<S>` | Type | Behavior |
| --- | --- | --- |
| `emit` | `(type, note, caption, partial?, tone?) => void` | Merges `partial` over the baseline, deep-copies the result and appends a frame |
| `frames` | `Frame<S>[]` | The frames recorded so far |
| `getState` | `() => S` | The merged state after the last `emit` |
| `setState` | `(next: S) => void` | Replaces the baseline that later emits merge onto |

`emit` does not accumulate. Each call starts from the baseline, so a field you leave out returns to its baseline value instead of keeping the previous frame's value. `makeBaseState` runs again on every `emit` until you call `setState`. If it returns a live array, each frame captures that array as it is at that moment.

Copying on `emit` starts in 0.2.2. In 0.2.1, frames keep references to your arrays, so copy them yourself in `makeBaseState` and in `partial`, for example `values: [...values]`.

```ts
const values = [2, 1];
const { emit, frames } = createRecorder(() => ({ values, active: null as number | null }));

emit('COMPARE', 'i=0', '2 is larger than 1.', { active: 0 });
values.reverse();
emit('DONE', '', 'Sorted.', {}, 'good');

frames[0].state; // { values: [2, 1], active: 0 }
frames[1].state; // { values: [1, 2], active: null }
```

### `createPrepRecorder`

```ts
function createPrepRecorder<S>(
  makeBaseState: () => S,
  options?: { merge?: (base: S, partial: LoosePartial<S>) => S },
): PrepRecorder<S>;
```

The same recorder for code compiled with `exactOptionalPropertyTypes`: `partial` accepts explicit `undefined` values. Pass `mergeState` as `merge` to skip them instead of writing them.

| Export | Signature | Use |
| --- | --- | --- |
| `mergeState` | `<S extends object>(base: S, partial: LoosePartial<S>) => S` | Merges only the fields that are defined |
| `LoosePartial<T>` | type | `Partial<T>` that also accepts explicit `undefined` |
| `createArrayRecorder` | same as `createRecorder` | An alias used by array simulators |

## Specialized recorders

These build on the same frame shape and fill in the state you would otherwise write by hand.

### Sorts

| Export | State | Extra controls |
| --- | --- | --- |
| `createSortRecorder(initial: number[])` | `SortState`: `values`, `compare`, `swap`, `sortedFrom`, `comparisons`, `swaps` | `incCompare`, `incSwap`, `setSortedFrom` |
| `createSelectionSortRecorder(initial: number[])` | `SelectionSortState`: `values`, `compare`, `minIdx`, `sortedUpto`, `comparisons`, `swaps` | `incCompare`, `incSwap`, `setSortedUpto` |
| `createInsertionSortRecorder(initial: number[])` | `InsertionSortState`: `values`, `key`, `keyIdx`, `compare`, `sortedUpto`, `comparisons`, `shifts` | `incCompare`, `incShift`, `setSortedUpto` |

Each returns `values` (a working copy to mutate), `n`, `frames` and an `emit` that takes positional highlights instead of a partial state:

```ts
// createSortRecorder
emit(type, note, caption, compare, swap, tone?);        // [number, number] | null each
// createSelectionSortRecorder
emit(type, note, caption, compare, minIdx, tone?);      // number | null each
// createInsertionSortRecorder
emit(type, note, caption, key, keyIdx, compare, tone?); // number | null each
```

Read counters from a frame's `state`. The `comparisons`, `swaps` and `sortedFrom` fields on the object that `createSortRecorder` returns keep their starting values. The `SortInput` and `SortEmit` types describe the input and that `emit` function.

### Graphs

```ts
function createGraphRecorder(
  adj: number[][],
  pos: { x: number; y: number }[],
  start: number,
  overrides?: Partial<GraphRecordState>,
): Recorder<GraphRecordState>;

function recordGraphBfs(
  adj: number[][],
  pos: { x: number; y: number }[],
  start: number,
  options: {
    initCaption: string;
    onDequeue?: (u: number, emit: GraphEmit, ctx: { visited: boolean[]; dist: number[]; queue: number[] }) => boolean;
    onFinish?: (emit: GraphEmit, ctx: { visited: boolean[]; dist: number[] }) => void;
  },
): Frame<GraphRecordState>[];
```

`recordGraphBfs` records a breadth-first search. Return `true` from `onDequeue` to stop early. An empty graph or a `start` outside it returns no frames. `GraphRecordState` holds `adj`, `pos`, `n`, `start`, `queue`, `visited`, `active`, `edge`, `dist`, `done` and `result`.

The recorder stores positions as `{ x, y }` objects, while `GraphBoard` takes `[x, y]` pairs. Convert them when you draw.

### Grids and tables

```ts
function createGridRecorder(grid: number[][], overrides?: Partial<GridRecordState>): Recorder<GridRecordState>;

function recordGridBfs(
  grid: number[][],
  start: [number, number],
  options: {
    initCaption: string;
    passable: (r: number, c: number, val: number) => boolean;
    onCell?: (r: number, c: number, emit: GridEmit, ctx: { visited: boolean[][]; dist: number[][]; queue: [number, number][] }) => boolean;
    onFinish?: (emit: GridEmit) => void;
  },
): Frame<GridRecordState>[];

function recordDpFill<T extends Record<string, unknown>>(
  makeBase: () => T,
  fill: (emit: (type: string, note: string, caption: string, partial?: Partial<T>, tone?: Tone) => void) => void,
): Frame<T>[];
```

`recordGridBfs` moves right, down, left and up through cells that `passable` allows. Return `true` from `onCell` to stop early. `recordDpFill` runs your `fill` callback with a recorder's `emit` and returns the frames. `GridRecordState` holds `grid`, `rows`, `cols`, `cur`, `visited`, `dist`, `done` and `result`.

### Trees

```ts
type LevelOrderTree = (number | null)[];

function createTreeRecorder(tree: LevelOrderTree, overrides?: Partial<TreeWalkState>): Recorder<TreeWalkState>;

function recordTreeDfs(
  tree: LevelOrderTree,
  visit: (i: number, depth: number, emit: TreeEmit, ctx: { visited: Set<number> }) => void,
  initCaption: string,
): Frame<TreeWalkState>[];
```

`recordTreeDfs` visits a node, then its left subtree, then its right subtree. `TreeWalkState` holds `tree`, `current`, `visited`, `depth`, `result` and `done`. The index helpers are `leftChild(i)`, `rightChild(i)`, `parent(i)` and `nodeValue(tree, i)`, which returns `null` for a missing node.

### Two-heap median

```ts
function recordDualHeapMedian(
  nums: number[],
  options: {
    initCaption: string;
    trackMedians?: boolean;
    doneCaption: (finalMedian: number | null, medians: number[]) => string;
  },
): Frame<DualHeapMedianState>[];
```

Records the running median of a stream. Set `trackMedians` to keep every intermediate median in the state. The options type is `DualHeapMedianOptions`. Draw the result with [`DualHeapBoard`](#dualheapboard).

The heap functions behind it return new arrays and leave their input alone:

| Export | Returns |
| --- | --- |
| `maxHeapPush(heap, v)`, `minHeapPush(heap, v)` | The new heap |
| `maxHeapPop(heap)`, `minHeapPop(heap)` | `[newHeap, popped]`; an empty heap gives `[[], 0]` |
| `minHeapPushGeneric(heap, item, compare)` | The new heap for any item type |
| `minHeapPopGeneric(heap, compare)` | `[newHeap, popped]`; check that the heap is not empty first |
| `medianFromHeaps(low, high)` | The median, or `0` when both heaps are empty |

## Play it back

```ts
function usePlayer(total: number, sequenceKey?: unknown): Player;
```

Pass the number of frames, and pass the frame array itself as `sequenceKey`. The player compares the key by reference. When it changes, playback rewinds to frame 0 and clears the loop, breakpoints, bookmarks and direction. Without it, two traces of equal length look like the same sequence. Create or memoize the array outside render so its identity stays stable.

| Member of `Player` | Type | Behavior |
| --- | --- | --- |
| `index` | `number` | Current frame, always within range |
| `total` | `number` | Frame count |
| `isPlaying` | `boolean` | Whether playback is running |
| `togglePlay` | `() => void` | Plays or pauses. At the end, playing starts over |
| `next`, `prev` | `() => void` | Move one frame and pause |
| `goTo` | `(i: number) => void` | Jump to a frame and pause |
| `reset` | `() => void` | Return to frame 0 and pause |
| `speed`, `setSpeed` | `number`, `(s: number) => void` | Multiplier from 0.25 to 4. At 1, a frame lasts 1100 ms |
| `loopStart`, `loopEnd` | `number \| null` | Inclusive repeat segment |
| `setLoopStart`, `setLoopEnd` | `(i: number \| null) => void` | Set or clear one end of the segment |
| `clearLoop` | `() => void` | Clears both ends |
| `breakpoints`, `toggleBreakpoint` | `Set<number>`, `(i: number) => void` | Playback pauses on these frames |
| `bookmarks` | `Map<number, string>` | Frame index to note |
| `setBookmark`, `removeBookmark` | `(i: number, note: string) => void`, `(i: number) => void` | An empty note removes the bookmark |
| `reversed`, `toggleReverse` | `boolean`, `() => void` | Play toward frame 0 |

Playback pauses its timer while the browser tab is hidden and resumes when it is visible again.

## Boards

Boards draw one state. They hold no playback state. Pass a stable `max`, `pos` or size across frames so the drawing does not jump.

### `ArrayBars`

One bar per value. Use it for sorting.

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `values` | `number[]` | required | Bar values |
| `tone` | `(i: number) => BarTone` | `'idle'` for every bar | State of each bar |
| `label` | `(i: number) => string \| number` | the index | Text under each bar |
| `height` | `number` | `180` | Chart height in pixels |
| `max` | `number` | the largest value | Value drawn at full height |

`BarTone` is `'idle' | 'compare' | 'swap' | 'sorted' | 'pivot' | 'min' | 'done'`.

### `ArrayRow`

Cells in a row with labeled pointers. Use it for binary search, two pointers and sliding windows. Long rows wrap onto balanced lines.

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `values` | `(number \| string)[]` | required | Cell values |
| `cellTone` | `(i: number) => string` | none | Class added to a cell |
| `pointers` | `ArrayPointer[]` | `[]` | Labels above or below cells |
| `windowRange` | `[number, number] \| null` | none | Inclusive range marked as the active window |
| `label` | `(i: number) => ReactNode` | the index | Text under each cell |
| `cellSize` | `number` | the `--viz-arow-cell` variable, or 34 | Cell width in pixels |
| `pointerSpace` | `boolean` | `true` | Reserves room for pointers so the row never shifts |

An `ArrayPointer` is `{ i: number; label: string; tone?: 'accent' | 'good' | 'bad' | 'warn'; place?: 'above' | 'below' }`. Set `i` to `-1` to hide it. `place` defaults to below.

### `GraphBoard`

Nodes and edges in an SVG. Combine it with a [graph layout](#graph-layouts).

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `adj` | `number[][]` | required | Adjacency list |
| `pos` | `[number, number][]` | required | Position of each node |
| `nodeClass` | `(n: number) => string` | required | Class for each node group |
| `label` | `(n: number) => string \| number` | the index | Node text |
| `nodeBadge` | `(n: number) => NodeBadgeProp` | none | Small badge, such as a distance |
| `nodeSubtitle` | `(n: number) => string \| null \| undefined` | none | Second line under the node |
| `activeNode`, `inspectNode`, `pickedNode` | `number \| null` | `null` | Highlighted nodes |
| `highlightEdge` | `[number, number] \| null` | `null` | One lit edge |
| `highlightEdges` | `[number, number][]` | `[]` | Several lit edges, such as a shortest path |
| `edgeTone` | `'active' \| 'clash' \| 'good' \| 'warn'` | `'active'` | Color of lit edges |
| `clashEdge` | `[number, number] \| null` | `null` | One rejected edge in its own color |
| `edgeLabel` | `(v: number, u: number) => string \| number \| undefined` | none | Weight at the edge midpoint |
| `directed` | `boolean` | `false` | Draw arrowheads |
| `curved` | `boolean` | `true` | In a directed graph, curve the two edges between nodes that point at each other |
| `width`, `height` | `number` | `300`, `220` | Smallest drawing area. It grows to fit the positions |
| `nodeRadius` | `number` | `20` | Node size |
| `onNodeClick` | `(node: number) => void` | none | Makes nodes selectable |
| `style`, `className` | `CSSProperties`, `string` | none | Passed to the SVG |

`NodeBadgeProp` is a string, a number, `null`, `undefined` or `NodeBadgeData`: `{ text: string | number; tone?: NodeBadgeTone; tooltip?: string }`. `NodeBadgeTone` is `'accent' | 'good' | 'warn' | 'muted' | 'clash' | 'info'`.

### `TreeBoard`

A binary tree in level order. The children of index `i` are `2i + 1` and `2i + 2`, and `null` marks a gap.

| Prop | Type | Default |
| --- | --- | --- |
| `tree` | `(number \| string \| null)[]` | required |
| `nodeClass` | `(i: number) => string` | required |
| `activeNode`, `pickedNode` | `number \| null` | `null` |
| `highlightChild` | `number \| null` | `null`; lights the edge into this node |
| `nodeRadius`, `gapX`, `gapY` | `number` | `18`, `46`, `62` |
| `onNodeClick` | `(i: number) => void` | none |
| `style` | `CSSProperties` | none |

### `NaryTreeBoard`

A tree with any number of children per node, such as a trie.

| Prop | Type | Default |
| --- | --- | --- |
| `nodes` | `NaryNode[]`, each `{ label: string; children: number[] }` | required; node 0 is the root |
| `nodeClass` | `(i: number) => string` | required |
| `activeNode` | `number \| null` | `null` |
| `highlightNode` | `number \| null` | `null`; lights the edge into this node |
| `nodeRadius`, `gapX`, `gapY` | `number` | `16`, `46`, `62` |
| `style` | `CSSProperties` | none |

### `GridBoard`

A matrix for grid searches and dynamic programming tables.

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `grid` | `(number \| string)[][]` | required | Cell values |
| `cellTone` | `(r: number, c: number) => string` | none | Class added to a cell |
| `label` | `(r: number, c: number) => string \| number` | the value | Cell text |
| `active` | `[number, number] \| null` | `null` | The current cell |
| `cellSize` | `number` | 28 to 36, from the grid size | Cell size in pixels |
| `onCellClick` | `(r: number, c: number) => void` | none | Renders cells as buttons |

`resolveGridCellSize(rows, cols, explicit?)` returns the size the board would pick.

### `QueueTape`

A queue drawn from front to back. Props: `items: number[]` and an optional `label: string`, which defaults to `queue · front →`.

### `DualHeapBoard`

The two heaps behind a running median. Props: `low: number[]`, `high: number[]`, and optional `highlightLow: boolean`, `highlightHigh: boolean` and `median: number | string | null`.

### `ArrayPatternView`

An `ArrayRow` inside a [`VizStage`](#stage-rail-and-stats). Props: `values`, `pointers`, `windowRange` and `cellTone` as in `ArrayRow`, plus an optional `rail: ReactNode`.

Each component also exports its props type: `ArrayBarsProps`, `ArrayRowProps`, `GraphBoardProps`, `TreeBoardProps`, `NaryTreeBoardProps`, `GridBoardProps`, `QueueTapeProps`, `DualHeapBoardProps` and `ArrayPatternViewProps`.

## Styling the boards

The package ships no stylesheet. HTML boards need layout rules as well as colors. SVG boards place their own shapes but read colors from CSS variables. `GraphBoard` embeds a few rules for its own animations and turns them off for readers who prefer reduced motion.

| Component | Class names | CSS variables |
| --- | --- | --- |
| `ArrayBars` | `bars`, `bar-col`, `bar`, `bar-<tone>`, `bar-val`, `bar-idx` | none |
| `ArrayRow` | `arow`, `arow-cell`, `in-window`, `arow-val`, `arow-idx`, `arow-slot`, `arow-ptr`, `ptr-<tone>`, `above`, `below` | `--viz-arow-cell`, `--mono`, `--fs-sm` |
| `GridBoard` | `grid-board`, `grid-cell`, `active` | none |
| `QueueTape` | `queue-tape`, `queue-label`, `queue-row`, `queue-cell`, `queue-empty` | none |
| `GraphBoard` | `graph-board-canvas`, `graph-node-group`, `graph-node-halo`, `graph-node-badge`, `graph-edge-group`, `graph-edge-pulse`, `graph-edge-label-group`, `graph-edge-label-box`, `node-label`, `node-label--edge`, `node-subtitle` | `--accent`, `--good`, `--warn`, `--edge`, `--edge-clash`, `--border`, `--surface`, `--text-1`, `--text-2`, `--text-3`, `--mono`, `--sans` |
| `TreeBoard` | `node-label` | `--edge`, `--edge-active`, `--ring`, `--accent`, `--viz-ease`, `--node-fs-xs` |
| `NaryTreeBoard` | `node-label` | `--edge`, `--edge-active`, `--ring`, `--node-fs-xs` |

Your `cellTone` and `nodeClass` return values become class names on the matching element. Set a `fill` for the circles under your node classes, because SVG shapes are black by default. `TreeBoard` and `NaryTreeBoard` draw no visible edges until you define `--edge` and `--edge-active`. The [example stylesheet](../examples/sort/style.css) is a working theme for `ArrayBars` in light and dark mode.

The stage, rail, inspector and teaching components use Tailwind CSS utility classes with LinearBits theme names such as `text-ink3` and `border-edge`. They also use layout classes such as `viz-stage` and `viz-rail`, which the package does not define. The same applies to `DualHeapBoard` and `ArrayPatternView`. Define the tokens and classes in your app, or build your own panels and use the other boards alone.

Moving cells carry a `data-flip` attribute with a key that follows the value between frames. The package does not animate it. It is there for a host that wants to morph one frame into the next.

## Graph layouts

Each function returns `[number, number][]` for the `pos` prop of `GraphBoard`. `w`, `h` and `pad` default to 352, 286 and 44.

| Export | Arrangement |
| --- | --- |
| `circleLayout(n, w?, h?, pad?)` | Nodes evenly spaced on a circle |
| `layeredLayout(layers, n, w?, h?, pad?)` | The layers you list, from left to right |
| `gridLayout(rows, cols, w?, h?, pad?)` | Rows and columns; node `r * cols + c` |
| `forceDirectedLayout(adj, options?)` | Springs along edges. The same input gives the same layout |
| `hierarchicalDagLayout(adj, w?, h?, pad?)` | Each node one layer right of its furthest predecessor. Cycles are broken the same way every time |

`ForceLayoutOptions` is `{ w?, h?, pad?, iterations?, k? }`, all numbers.

```tsx
const adj = [[1, 2], [3], [3], []];
const pos = hierarchicalDagLayout(adj);

<GraphBoard adj={adj} pos={pos} directed nodeClass={(n) => (n === 0 ? 'start' : 'node')} />;
```

## Stage, rail and stats

A stage puts the main animation on the left and a side rail for changing values on the right, so a growing stack or queue never rescales the drawing.

| Component | Props | Use |
| --- | --- | --- |
| `VizStage` | `children`, `rail?`, `railWidth?`, `minHeight?`, `compact?`, `className?` | The stage |
| `VizBoard` | `children`, `className?` | A plain board wrapper |
| `RailSection` | `label?`, `hint?`, `icon?`, `iconTone?`, `children`, `className?` | A labeled group in the rail |
| `RailSubsection` | `label?`, `children`, `className?` | A nested group |
| `RailGroup` | `label?`, `children` | Several `RailStat` rows under one label |
| `RailStat` | `StatKVInput` | One key and value |
| `RailStack` | `label?`, `items`, `empty?`, `topLabel?`, `bottomLabel?`, `highlightEnd?`, `className?` | A stack or queue. The last item is drawn on top |
| `RailSteps` | `label?`, `steps`, `activeId`, `className?` | Algorithm phases marked done, current or pending |
| `RailResult` | `label?`, `value`, `tone?` | The running or final answer |
| `VizTree` | `nodes`, `className?` | Nested key and value rows |
| `VizStatStrip`, `VizStatGroup`, `VizStat` | `children`; `VizStat` takes `StatKVInput` | A horizontal strip of values under the animation |
| `VizStatRow` | `k`, `v` | One row in an inspector |
| `VizValue` | `value`, `className?` | A value that flashes when it changes |
| `VizCaption`, `VizHint` | `children`, `className?` | Primary and secondary text |
| `VizEmpty` | `message?` | Placeholder, `No frame.` by default |
| `VizInspector` | `children?`, `empty?` | Padded wrapper that shows `VizEmpty` without children |
| `CollapsibleDetails` | `title`, `body`, `size?`, `maxHeightClass?` | A folded note |
| `PathDisplay` | `value`, `tracking?`, `className?` | A path or string |
| `CharCell` | `children`, `active?`, `className?`, `onClick?` | One character |
| `DpHeader`, `DpCell` | `children`, `width?`; `DpCell` also takes `height?` and `tone?` | Header and cell of a table |
| `ExprToken` | `children`, `className?` | One token of an expression |

| Type | Shape |
| --- | --- |
| `StatKVInput` | `{ k, v, icon?, tone?, reserve?, wrap? }`. `reserve` holds width for the widest value |
| `TreeNode` | `{ k, v, tone?, children? }` |
| `RailStackItem` | A string, a number or `{ label, tone? }` |
| `RailStep` | `{ id: string; label: ReactNode }` |
| `RailRootTone` | `'accent' \| 'good' \| 'warn' \| 'bad'` |
| `VizBoardProps<S>` | An alias of `PluginViewProps<S>` |

`railItem(label, tone?)` builds a stack item. `captionFromMove(frame)` returns the caption or an empty string, and `useFrameState(frame)` returns the state or `null`. `resolveRailRootIcon(label)` and `resolveRailRootTone(label)` pick the icon and tone that a rail label gets by default.

## Inspectors

An inspector shows the variables of the current frame. All of them except `ArrayPatternInspector` accept `frame: Frame<S> | null` and `selectedNode: number | null`, the `InspectorProps<S>` type.

| Export | Extra props | Notes |
| --- | --- | --- |
| `SortInspector` | `metricLabel?`, `metricValue?`, `hideMetric?`, `sortedLabel?`, `sortedValue?`, `hideSorted?`, `extra?` | Needs a state with `comparisons` and `values`. The metric defaults to `swaps` |
| `GraphInspector` | `rows: (state: S) => ReactNode` | Fill it with `GraphStatRow`, an alias of `VizStatRow` |
| `ArrayPatternInspector` | `rows: [string, value][]` only | A value can be a `TreeNode[]` for maps and nested state |
| `withInspectorNotes(Inspector, sections)` | `sections: InspectorNoteSection[]` | Returns the inspector with folded notes, each `{ title: string; body: string }` |

`SortInspectorState` and `SortInspectorOptions<S>` type the first one.

## Plugins

A plugin bundles one algorithm for a host such as the LinearBits app: its inputs, recorder, view and teaching material. `definePlugin` returns the object unchanged and gives you type checking.

```tsx
import { definePlugin, recordTreeDfs, TreeBoard } from '@linearbits/runtime';

export const preorder = definePlugin({
  meta: {
    id: 'preorder',
    title: 'Preorder traversal',
    difficulty: 'Easy',
    tags: ['tree'],
    summary: 'Visit a node before its children.',
  },
  inputs: [{ id: 'small', label: 'Three nodes', value: [2, 1, 3] }],
  record: (tree: number[]) =>
    recordTreeDfs(
      tree,
      (i, depth, emit) =>
        emit('VISIT', `i=${i}`, `Visit ${tree[i]}.`, { current: i, depth }),
      'Start at the root.',
    ),
  View: ({ frame }) => (
    <TreeBoard
      tree={frame.state.tree}
      activeNode={frame.state.current}
      nodeClass={(i) => (frame.state.current === i ? 'active' : 'node')}
    />
  ),
});
```

| Field of `ProblemPlugin<I, S>` | Type | Required |
| --- | --- | --- |
| `meta` | `PluginMeta` | yes |
| `inputs` | `SampleInput<I>[]`, each `{ id, label, value, hint? }` | yes |
| `record` | `(input: I) => Frame<S>[]` | yes |
| `View` | component taking `PluginViewProps<S>` | yes |
| `Inspector` | component taking `InspectorProps<S>` | no |
| `verdict` | `(frames: Frame<S>[]) => Verdict`, where `Verdict` is `{ ok: boolean; label: string }` | no |
| `tabs`, `wires` | `PluginTab[]`, `PluginWires` | no |
| `code`, `extraCode`, `codePieces` | `PluginCode`, `PluginCode[]`, `CodePiece[]` | no |
| `quiz` | `QuizQuestion[]` | no |
| `editable`, `inputBuilders` | `EditableField[]`, a list of `InputBuilderKind` names | no |
| `runnerCases` | `RunnerCase[]` | no |

`PluginMeta` requires `id`, `title`, `difficulty`, `tags` and `summary`. Its optional fields are `number`, `source`, `timeComplexity`, `spaceComplexity`, `transition`, `static`, `designHybrid`, `deltaInCanvas` and `selfFitCanvas`. `PluginViewProps<S>` requires `frame` and can receive `previousFrame`, `changedKeys`, `selectedNode`, `onSelectNode` and `compact` from the host.

| Export | Purpose |
| --- | --- |
| `definePluginView({ View, Inspector })` | Type-checks a view and inspector that share a state |
| `verdictAlwaysOk(label)` | A verdict that always succeeds |
| `verdictLastFrameTone(okLabel, badLabel)` | Fails when the last frame's tone is `'bad'` |
| `CANVAS_MODES`, `isCanvasMode`, `normalizeCanvasMode` | The `play`, `learn` and `visualize` modes, a guard and a parser that falls back to `play` |

Supporting types: `Difficulty`, `VizTransition`, `CanvasMode`, `CanvasModeParam`, `PluginTabMode`, `PanelProps`, `PluginWire`, `RunnerCaseComparator`, `RunnerJsonValue`, `QuizChoice`, `AnimationMeta` and `ProblemMeta`. Their fields are documented in [`types.ts`](../packages/anim-runtime/src/core/types.ts) and [`loader.ts`](../packages/anim-runtime/src/loader.ts).

## Teaching panels

Panels are React components that a plugin lists in `tabs`. The versions in this package are compact. A host can replace them with its own.

```ts
function wireTeachingStack<I, S>(config: TeachingStackConfig<I, S>): TeachingStackResult;
```

`wireTeachingStack` builds the usual set in one call: a Cases tab, a Quiz tab and a Simulate tab, each present only when you supply its content. Spread the result into `definePlugin`.

| Field of `TeachingStackConfig` | Type |
| --- | --- |
| `record`, `View`, `inputs`, `verdict?` | As in the plugin |
| `practice` | `PracticeBundle<I>`: `quiz?`, `codePieces?`, `cases?`, `simulateQuestion?` |
| `simulateSide?` | `boolean`; puts the Simulate tab in the side dock |

`TeachingStackResult` is `{ tabs, wires, quiz?, codePieces? }`.

| Export | Options | Panel |
| --- | --- | --- |
| `makeCasesPanel(options)` | `record`, `View`, `good`, `bad?`, `goodLabel?`, `badLabel?`, `intro?` | Worked examples and counterexamples |
| `makeQuizPanel(quiz, config?)` | `config.shuffle?` draws a new order for each mount | One question at a time, one answer per question |
| `makeSimulatePanel(options)` | `inputs`, `record`, `View`, `question?`, `verdict?` | Runs the algorithm on a chosen input |
| `practicePanelUsesView(Panel, View)` | | Whether a panel was built with that view |
| `replacePracticePanelView(Panel, View)` | | The same panel rebuilt with another view |

A `WorkedCase<I>` needs `id` and `input`. Optional fields are `title`, `label`, `inputLabel`, `returns`, `tone`, `frame`, `question`, `answer` and `note`. The Cases panel in this package renders the title or label, the frame you choose (the last one by default) and the note. The other fields, `goodLabel` and `badLabel` are for hosts with a fuller panel. A `QuizQuestion` needs `id`, `prompt`, `choices` and `explain`. Its `multiSelect` and `kind` fields are for hosts with a fuller quiz interface; `makeQuizPanel` renders `choices` as single-answer buttons.

## Code pieces

These helpers turn a solution into blocks that a learner puts back in order. A `CodePiece` is `{ id: string; code: string; role: string }`. The automatic split follows Go syntax, so write the pieces yourself for other languages.

| Export | Returns |
| --- | --- |
| `splitCodeIntoPieces(source)` | Ordered pieces, or `null` when the source does not split well |
| `codePiecesFromSource(source)` | The same, with `undefined` instead of `null` |
| `resolveCodePieces(source, curated?)` | Your curated pieces when they rebuild the source, otherwise an automatic split. If the split fails, the curated pieces or `null` |
| `joinPieces(pieces)` | The pieces as one string |
| `assembleDraft(reference, pieces)` | The preamble and the pieces with the spacing of `reference` |
| `preambleForPieces(reference, pieces)` | The package, import and comment lines before the first piece |
| `mergeBraceOnlyPieces`, `foldLeadingCloseBraces`, `stripPreamblePieces`, `capToMaxPieces` | Cleaned-up pieces |
| `isBraceOnlyPiece(code)`, `isPreambleOnlyPiece(code)` | A boolean |
| `MIN_REASSEMBLE_PIECES`, `MAX_PIECES` | `2` and `6` |

## Effects

An effect takes frames and returns frames. Effects run on a finished trace, so the algorithm does not run again.

```ts
import { applyEffect } from '@linearbits/runtime';

const slower = applyEffect('slow', frames, { factor: 3 }); // each frame three times
const review = applyEffect('mask', frames, { probability: 0.3, seed: 7 }); // a repeatable sample
```

| Id | Export | Data and defaults | Result |
| --- | --- | --- | --- |
| `fast` | `fastEffect` | `FastData`: `factor: 2` | Every nth frame, plus the last |
| `slow` | `slowEffect` | `SlowData`: `factor: 2` | Each frame repeated |
| `reverse` | `reverseEffect` | `ReverseData`: `enabled: true` | Last frame first |
| `palindrome` | `palindromeEffect` | `PalindromeData`: `enabled: true` | Forward, then backward |
| `late` | `lateEffect` | `LateData`: `skip: 1` | Without the first frames |
| `mask` | `maskEffect` | `MaskData`: `probability: 0.5`, `seed: 42` | A random sample that keeps the first and last frame |
| `ply` | `plyEffect` | `PlyData`: `times: 2` | Each frame repeated |
| `adsr` | `adsrEffect` | `AdsrData`: `attack: 0`, `release: 0` | Trimmed at the start and end |

| Export | Signature |
| --- | --- |
| `applyEffect` | `(id: string, frames: Frame[], data: unknown) => Frame[]`. An unknown id returns `frames` unchanged |
| `getEffect` | `(id: string) => EffectPlugin \| undefined` |
| `isKnownEffectId` | `(id: string) => boolean` |
| `effectTraceSnippet` | `(id: string, data: unknown) => string`, for example `fast(×2)` |
| `EFFECTS` | The registered effects, in the order above |
| `defineEffect` | `<D>(effect: EffectPlugin<D>) => EffectPlugin<D>`. It types an effect; it does not register it |
| `EffectDataMap` | A type from effect id to its data |

Effects that repeat frames stop at 5,000 frames.

## Safe recording limits

Import these from `@linearbits/runtime/core/recordFrames`. Use them when the input or the plugin comes from someone else. The limits apply after `record` returns: they do not stop a slow or endless function, and they do not sandbox its code.

| Export | Signature or value | Purpose |
| --- | --- | --- |
| `recordBoundedFrames` | `<I, S>(plugin: ProblemPlugin<I, S>, input: I) => Frame<S>[]` | Runs `record`, checks every frame, enforces the limits and returns copies |
| `snapshotState` | `<S>(state: S) => S` | `structuredClone` with a shallow copy as a fallback |
| `MAX_EFFECT_FRAMES` | `5_000` | Later frames are dropped |
| `MAX_ACTIVE_RECORDING_BYTES` | 64 MiB | A larger trace throws an error |

`estimateRetainedBytes(value, limit, seen?)` from `@linearbits/runtime/core/retainedBytes` returns an approximate size and stops counting once it passes `limit`.

## Small helpers

| Export | Purpose |
| --- | --- |
| `cn(...inputs)` | Joins class names with `clsx` and resolves conflicts with `tailwind-merge` |
| `at(arr, index)` | Reads an element without `undefined` in the type. It does not check bounds |
| `toBitStrings(n, width?)`, `toBitNumbers(n, width)` | Binary digits, most significant first |
| `exponentBitStrings(exp)` | Binary digits of an exponent |
| `vizText`, `vizPad` | Text and padding class names shared by the kit |
| `STRUDEL_NODE_W` | A layout width of 400 used by LinearBits |

Icons are 12 × 12 SVG components that take no props and follow `currentColor`: `IconRange`, `IconXor`, `IconBit`, `IconBucket`, `IconSpark`, `IconFileTree`, `IconPath`, `IconDup`, `IconGhost`, `IconMap`, `IconBranch`, `IconQueue`, `IconStack`, `IconOrder`, `IconFocus`, `IconFlag` and `IconPhase`.
