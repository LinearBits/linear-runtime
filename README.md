# ![LinearBits Runtime](docs/showcase/cover.svg)

**Watch insertion sort move one value at a time.** Drag the slider to step 14, where 2 sits next to 9. Predict the next swap, then advance one step to check.

[**Play insertion sort**](https://runtime.linearbits.com/) · [Features](#features) · [First contribution](#first-contribution) · [Install](#install)

<a href="https://runtime.linearbits.com/">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/showcase/narrow.png">
    <img src="docs/showcase/sort.png" alt="Insertion sort at step 14 of 31, comparing a highlighted 2 with the preceding 9" width="100%">
  </picture>
</a>

## Features

- <img src="docs/showcase/layers.svg" width="22" height="22" alt=""> **Record a trace.** Capture successive snapshots of values, positions and decisions.
- <img src="docs/showcase/chart.svg" width="22" height="22" alt=""> **Draw a board.** Render array bars, graphs, trees, grids or heaps with React components.
- <img src="docs/showcase/play.svg" width="22" height="22" alt=""> **Control playback.** Play, pause, advance one step or scrub to an earlier comparison.
- <img src="docs/showcase/code.svg" width="22" height="22" alt=""> **Teach the reasoning.** Add inspector notes, worked cases, quizzes and code reconstruction exercises.

<a href="docs/showcase/workflow.svg">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/showcase/steps.svg">
    <img src="docs/showcase/workflow.svg" alt="Record states → Draw the board → Replay each step" width="100%">
  </picture>
</a>

<details>
<summary><strong>Recorders and visual components</strong></summary>

- Use the [recorder helpers](packages/anim-runtime/src/shared/createRecorder.ts) and the [player hook](packages/anim-runtime/src/core/usePlayer.ts) to separate state changes from playback.
- Build a visualization with boards, shared colors, spacing, icons and verdicts. Reuse graph layouts and specialized recorders for sorts, graphs, grids, trees and median tracking.
- Show the decisions behind a change with sorting and graph inspectors, notes and highlighted values.

</details>

<details>
<summary><strong>Teaching tools and packaging</strong></summary>

- Use the teaching helpers to connect worked examples, quizzes, simulations and practice panels.
- Split code into pieces, assemble a draft and join it again for reconstruction exercises. The [public entry point](packages/anim-runtime/src/index.ts) lists the exported helpers.
- Build the TypeScript declarations, inspect the packaged files and verify that each compiled entry point can be imported.

</details>

## First contribution

Change the input array in [the sorting example](examples/sort/main.jsx) to include two equal values. Check that stepping backward restores the previous state and that equal neighbors stay in order. After [building the runtime](#develop), rebuild the demo. Package changes follow the [upstream mirror process](CONTRIBUTING.md#how-changes-land).

```sh
node examples/sort/build.mjs
npm run verify:package
```

[Contributing](CONTRIBUTING.md) · [Open an issue](https://github.com/LinearBits/linear-runtime/issues/new/choose) · [Discussions](https://github.com/LinearBits/linear-runtime/discussions) · [Support](SUPPORT.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [License map](LICENSE-MAP.md)

<details>
<summary><strong>Setup help</strong></summary>

If the demo cannot resolve the runtime, run `npm run build` before the example build. Serve the result over HTTP as described in [Run the example](#run-the-example).

</details>

## Install

[Download 0.2.2](https://github.com/LinearBits/linear-runtime/releases/tag/release/2026-12-15-oss) · [Phone preview](docs/insertion-sort-mobile.png) · [MIT license](#license)

| Package | Purpose |
| --- | --- |
| [`@linearbits/runtime`](packages/anim-runtime) | Animation player, board and visualization primitives used by course content |

```bash
npm install @linearbits/runtime react react-dom lucide-react
```

`@linearbits/plugin-sdk` is retired. Its pack contract and course tooling merged into the LinearBits platform's internal `@linearbits/sdk`, and it is no longer published from this repository.

## Develop

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run verify:package
```

## Run the example

After building the runtime, run `node examples/sort/build.mjs` from this directory. Serve `examples/sort/dist` over HTTP. The [example](examples/sort/main.jsx) passes a snapshot of each step to `ArrayBars`. Use the arrows to inspect a swap or drag the slider to jump to any step.

## Source and release verification

The [runtime source](packages/anim-runtime/src) mirrors the platform package. Report problems and propose changes in [Issues](https://github.com/LinearBits/linear-runtime/issues). The mirror rewrites `@linear-anim/runtime` to `@linearbits/runtime` for npm consumers.

After building, `npm run verify:package` packs the checkout, compares the bundled MIT license to the repository license, checks the declared source and declaration files, and imports each compiled entry point from the extracted package.

Run `npm pack --ignore-scripts --workspace @linearbits/runtime` after verification to create a local release archive. Install that archive with `npm install ./linearbits-runtime-0.2.2.tgz` when testing this revision before it reaches the registry. Publishing to npm requires a separate maintainer release.

## License

You can use the runtime in free and paid products, including proprietary plugins. Keep the [MIT copyright and permission notice](LICENSE) with copies or substantial portions. Distribute the sorting example with its generated `licenses.txt`. Check the licenses of any separate SDK, host code, course material or artwork you bundle.

See the [license map](LICENSE-MAP.md) for the boundary between the MIT runtime and explicitly marked premium add-ons. See [NOTICE](NOTICE), the [trademark policy](TRADEMARKS.md) and the [contributor agreement](CLA.md).
