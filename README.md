<img align="right" src=".github/icon.svg" width="84" height="84" alt="A play button above a trace with four steps">

# LinearBits Runtime

[Discussions](https://github.com/LinearBits/linear-runtime-oss/discussions) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md)

React components for playing back algorithm traces and visualizing data structures.

[Try insertion sort](https://linearbits.github.io/linear-runtime-oss/) · [Download 0.2.2](https://github.com/LinearBits/linear-runtime-oss/releases/tag/release/2026-12-15-oss) · [Mobile preview](docs/insertion-sort-mobile.png)

[![Insertion sort comparing 6 and 7 in a ten-value array](docs/insertion-sort.png)](https://linearbits.github.io/linear-runtime-oss/)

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

The [runtime source](packages/anim-runtime/src) mirrors the platform package. Report problems and propose changes in [Issues](https://github.com/LinearBits/linear-runtime-oss/issues). The mirror rewrites `@linear-anim/runtime` to `@linearbits/runtime` for npm consumers.

After building, `npm run verify:package` packs the checkout, compares the bundled MIT license to the repository license, checks the declared source and declaration files, and imports each compiled entry point from the extracted package.

Run `npm pack --ignore-scripts --workspace @linearbits/runtime` after verification to create a local release archive. Install that archive with `npm install ./linearbits-runtime-0.2.2.tgz` when testing this revision before it reaches the registry. Publishing to npm requires a separate maintainer release.

## License

You can use the runtime in free and paid products, including proprietary plugins. Keep the [MIT copyright and permission notice](LICENSE) with copies or substantial portions. Distribute the sorting example with its generated `licenses.txt`. Check the licenses of any separate SDK, host code, course material or artwork you bundle.

See the [license map](LICENSE-MAP.md) for the boundary between the MIT runtime and explicitly marked premium add-ons. See [NOTICE](NOTICE), the [trademark policy](TRADEMARKS.md) and the [contributor agreement](CLA.md).
