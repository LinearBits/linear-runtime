# ![LinearBits Runtime](docs/showcase/cover.svg)

`@linearbits/runtime` is a React library for step-by-step algorithm animations. You record what an algorithm does as a list of frames, then play, pause, step and scrub through them on ready-made boards. It is for course authors, teachers and developers who want to show how code works.

[**Play insertion sort**](https://runtime.linearbits.com/) · [Install](#install) · [Example](#build-a-visualization) · [API reference](docs/API.md) · [Architecture](docs/ARCHITECTURE.md) · [First contribution](#first-contribution)

[![License: MIT](https://img.shields.io/badge/license-MIT-3ecf8e)](LICENSE) ![Node.js 24.19 or later for development](https://img.shields.io/badge/node-%E2%89%A5%2024.19.0-3ecf8e)

<a href="https://runtime.linearbits.com/">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/showcase/narrow.png">
    <img src="docs/showcase/sort.png" alt="Insertion sort at step 14 of 31, comparing a highlighted 2 with the preceding 9" width="100%">
  </picture>
</a>

**Watch insertion sort move one value at a time.** In the [live demo](https://runtime.linearbits.com/), drag the slider to step 14, where 2 sits next to 9. Predict the next swap, then advance one step to check.

An animation that draws while the algorithm runs is hard to pause and harder to rewind. The runtime separates the two: the algorithm runs once and leaves a trace, and React renders one frame of that trace at a time. Stepping backward is then as cheap as stepping forward. [LinearBits](https://github.com/LinearBits/linear-bits) plays its lesson animations with the same source, and this repository is the public MIT mirror of it.

## Features

- <img src="docs/showcase/layers.svg" width="22" height="22" alt=""> **Record a trace.** [`createRecorder`](docs/API.md#record-a-trace) collects one frame per step. From 0.2.2 it copies the state, so later changes to your arrays never rewrite an earlier frame. Specialized recorders cover sorts, graph and grid breadth-first search, tree walks and two-heap medians.
- <img src="docs/showcase/chart.svg" width="22" height="22" alt=""> **Draw a board.** Render [array bars, array rows with pointers, graphs, binary and n-ary trees, grids, queues or two heaps](docs/API.md#boards) with React components.
- <img src="docs/showcase/play.svg" width="22" height="22" alt=""> **Control playback.** [`usePlayer`](docs/API.md#play-it-back) gives you play, pause, step, scrub, speed from 0.25× to 4×, reverse, a repeat segment, breakpoints and bookmarks.
- <img src="docs/showcase/code.svg" width="22" height="22" alt=""> **Teach the reasoning.** Add [inspector notes, worked cases, quizzes](docs/API.md#teaching-panels) and [code reconstruction exercises](docs/API.md#code-pieces).
- **Reshape a trace.** Eight [effects](docs/API.md#effects) slow down, reverse, trim or thin out a list of frames without rerunning the algorithm.

<a href="docs/showcase/workflow.svg">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/showcase/steps.svg">
    <img src="docs/showcase/workflow.svg" alt="Record states → Draw the board → Replay each step" width="100%">
  </picture>
</a>

## Install

The package needs React 18.3.1 or later in the 18 line, or React 19. It ships ES modules and TypeScript declarations, with no CommonJS build.

```bash
npm install @linearbits/runtime react react-dom
```

npm serves version 0.2.1. To use [0.2.2](https://github.com/LinearBits/linear-runtime/releases/tag/release/2026-12-15-oss), install the archive attached to the GitHub release:

```bash
npm install https://github.com/LinearBits/linear-runtime/releases/download/release/2026-12-15-oss/linearbits-runtime-0.2.2.tgz react react-dom
```

Two differences matter for this page. From 0.2.2, `createRecorder` copies the state at each step; with 0.2.1, you copy your arrays yourself. The `@linearbits/runtime/loader` entry point also starts in 0.2.2. To try unreleased changes, [pack this checkout](#source-and-release-verification).

| Package | Purpose |
| --- | --- |
| [`@linearbits/runtime`](packages/anim-runtime) | Animation player, board and visualization primitives used by course content |

`@linearbits/plugin-sdk` is retired. Its pack contract and course tooling merged into the LinearBits platform's internal `@linearbits/sdk`, and it is no longer published from this repository.

## Build a visualization

This component records insertion sort, then plays the trace on `ArrayBars`.

```jsx
import { ArrayBars, createRecorder, usePlayer } from '@linearbits/runtime';
import './board.css';

function recordInsertionSort(input) {
  const values = [...input];
  const { emit, frames } = createRecorder(() => ({ values: [...values], sorted: 1, active: null }));

  emit('START', `n=${values.length}`, 'One value is already a sorted section.');
  for (let i = 1; i < values.length; i++) {
    let j = i;
    while (j > 0 && values[j - 1] > values[j]) {
      emit('SWAP', `j=${j}`, `${values[j]} is smaller than ${values[j - 1]}. Swap them.`, {
        sorted: i + 1,
        active: j,
      });
      [values[j - 1], values[j]] = [values[j], values[j - 1]];
      j--;
    }
    emit('PLACE', `i=${i}`, `The first ${i + 1} values are sorted.`, { sorted: i + 1 });
  }
  return frames;
}

const frames = recordInsertionSort([7, 3, 9, 4]);

export function InsertionSort() {
  const player = usePlayer(frames.length, frames);
  const { move, state } = frames[player.index];
  const tone = (i) => (i === state.active ? 'pivot' : i < state.sorted ? 'sorted' : 'idle');

  return (
    <section>
      <ArrayBars values={state.values} max={9} tone={tone} />
      <p role="status">{move.caption}</p>
      <button onClick={player.prev} disabled={player.index === 0}>Back</button>
      <button onClick={player.togglePlay}>{player.isPlaying ? 'Pause' : 'Play'}</button>
      <button onClick={player.next} disabled={player.index === player.total - 1}>Next</button>
      <input
        type="range"
        aria-label="Step"
        min={0}
        max={player.total - 1}
        value={player.index}
        onChange={(event) => player.goTo(Number(event.target.value))}
      />
    </section>
  );
}
```

The package does not include a stylesheet. Boards emit plain class names, so you choose the look. Save this as `board.css` for the bars above:

```css
.bars { display: flex; gap: 8px; margin-bottom: 32px; }
.bar-col { position: relative; display: flex; flex: 1; flex-direction: column; justify-content: flex-end; }
.bar { background: #888; color: #171717; text-align: center; }
.bar-sorted { background: #3ecf8e; }
.bar-pivot { background: #f4ad58; }
.bar-idx { position: absolute; top: 100%; width: 100%; text-align: center; }
```

You should see four bars and a caption. Four values produce seven frames, and the second one highlights 3 with the caption "3 is smaller than 7. Swap them." The copy in `[...values]` is what keeps each frame separate on 0.2.1. The [styling reference](docs/API.md#styling-the-boards) lists the classes and CSS variables of every board.

## How it works

```mermaid
flowchart LR
    A["Your algorithm"] -->|"emit(type, note, caption, state)"| B["Recorder"]
    B -->|"copies state at each step"| C["Frame list"]
    C -.->|"optional"| E["Effects"]
    E -.-> C
    C -->|"length and identity"| D["usePlayer"]
    D -->|"current index"| F["Your component"]
    C -->|"frames[index].state"| F
    F --> G["Board"]
```

A **frame** holds a `move` (what happened, with a caption) and a `state` (a snapshot of the values). `usePlayer` never reads your data. It tracks an index from 0 to the last frame, and your component reads the frame at that index. Boards are display components: they take values and callbacks, and draw them.

Read the [architecture guide](docs/ARCHITECTURE.md) for the entry points, the memory limits and how this repository follows the platform's source.

## Repository layout

| Path | Contents |
| --- | --- |
| [`packages/anim-runtime/`](packages/anim-runtime) | The published package, mirrored from the LinearBits platform |
| [`examples/sort/`](examples/sort) | The insertion sort demo behind [runtime.linearbits.com](https://runtime.linearbits.com/) |
| [`scripts/`](scripts/README.md) | Architecture check and package verification |
| [`docs/`](docs/README.md) | API reference, architecture guide and screenshots |
| [`.github/`](.github) | Workflows, issue forms and code owners |

## Documentation

| Guide | Read it to |
| --- | --- |
| [API reference](docs/API.md) | Look up an export, its signature or a component's props |
| [Architecture](docs/ARCHITECTURE.md) | Understand the trace model, the entry points and the mirror process |
| [Package README](packages/anim-runtime/README.md) | See what ships in the npm package |
| [Scripts](scripts/README.md) | Find out what each check does |
| [Contributing](CONTRIBUTING.md) | Propose a change |

## Develop

Use Node.js `24.19.0`, the version in [`.nvmrc`](.nvmrc).

```bash
git clone https://github.com/LinearBits/linear-runtime.git
cd linear-runtime
npm ci
npm run check
```

| Command | What it does |
| --- | --- |
| `npm run arch` | Checks import boundaries, import cycles, document links and file sizes |
| `npm run typecheck` | Type-checks the package |
| `npm test` | Runs the Vitest suite |
| `npm run build` | Compiles JavaScript and declarations into `packages/anim-runtime/dist` |
| `npm run verify:package` | Packs the build and imports every entry point from the archive |
| `npm run check` | Runs `arch`, `typecheck`, `test` and `build` in that order |

The `make` targets of the same names (`make verify-package` for the last script) switch to the pinned Node.js version first when nvm is installed.

## Run the example

Build the runtime, then the demo:

```bash
npm run build
node examples/sort/build.mjs
```

Serve `examples/sort/dist` over HTTP, for example with `python3 -m http.server --directory examples/sort/dist 8000`, and open http://localhost:8000. The [example](examples/sort/main.jsx) passes a snapshot of each step to `ArrayBars`. Use the arrows to inspect a swap or drag the slider to jump to any step. There is also a [phone preview](docs/insertion-sort-mobile.png).

## Source and release verification

The [runtime source](packages/anim-runtime/src) mirrors the platform package. Report problems and propose changes in [Issues](https://github.com/LinearBits/linear-runtime/issues). The mirror rewrites `@linear-anim/runtime` to `@linearbits/runtime` for npm consumers.

After building, `npm run verify:package` packs the checkout, compares the bundled MIT license to the repository license, checks the declared source and declaration files, and imports each compiled entry point from the extracted package.

To install this checkout in another project, create an archive after verification:

```bash
npm pack --ignore-scripts --workspace @linearbits/runtime
```

Then run `npm install /path/to/linear-runtime/linearbits-runtime-0.2.2.tgz` in that project. Publishing to npm requires a separate maintainer release.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| A board shows unstyled text | The package ships no stylesheet | Add styles for the [board's classes](docs/API.md#styling-the-boards) |
| Every frame shows the final values | The frames share one mutable object. `createRecorder` in 0.2.1 does not copy the state | Use 0.2.2, or copy arrays in the base state, as in `values: [...values]` |
| A field returns to its first value in the next frame | `emit` merges onto the baseline, not onto the previous frame | Pass the field on every `emit`, or move the baseline with `setState` |
| `require()` fails with `No "exports" main defined` | The package is ES modules only | Use `import` |
| `The preview exceeds the 64 MiB memory limit. Reduce the input size.` | `recordBoundedFrames` stopped an oversized trace | Record a smaller input or store less in each state |
| The demo build cannot resolve `@linearbits/runtime` | `packages/anim-runtime/dist` does not exist yet | Run `npm run build` before `node examples/sort/build.mjs` |
| `linear-runtime needs Node 24.19.0 (.nvmrc)` | A `make` target ran on another Node.js version | Install that version with nvm |

## First contribution

Change the input array in [the sorting example](examples/sort/main.jsx) to include two equal values. Check that stepping backward restores the previous state and that equal neighbors stay in order. After [building the runtime](#develop), rebuild the demo. Package changes follow the [upstream mirror process](CONTRIBUTING.md#how-changes-land).

```sh
node examples/sort/build.mjs
npm run verify:package
```

[Contributing](CONTRIBUTING.md) · [Open an issue](https://github.com/LinearBits/linear-runtime/issues/new/choose) · [Discussions](https://github.com/LinearBits/linear-runtime/discussions) · [Support](SUPPORT.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [License map](LICENSE-MAP.md)

## License

You can use the runtime in free and paid products, including proprietary plugins. Keep the [MIT copyright and permission notice](LICENSE) with copies or substantial portions. Distribute the sorting example with its generated `licenses.txt`. Check the licenses of any separate SDK, host code, course material or artwork you bundle.

See the [license map](LICENSE-MAP.md) for the boundary between the MIT runtime and explicitly marked premium add-ons. See [NOTICE](NOTICE), the [trademark policy](TRADEMARKS.md) and the [contributor agreement](CLA.md).
