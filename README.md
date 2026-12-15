# LinearBits Runtime

The public animation runtime used by LinearBits course content.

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

## Source and release verification

The [platform runtime](https://github.com/LinearBits/linear-bits-oss/tree/main/packages/anim-runtime) is the source of this package. Submit runtime changes there. The mirror rewrites `@linear-anim/runtime` to `@linearbits/runtime` for npm consumers.

After building, `npm run verify:package` packs the checkout, compares the bundled MIT license to the repository license, checks the declared source and declaration files, and imports each compiled entry point from the extracted package.

Run `npm pack --ignore-scripts --workspace @linearbits/runtime` after verification to create a local release archive. Install that archive with `npm install ./linearbits-runtime-0.2.2.tgz` when testing this revision before it reaches the registry. Publishing to npm requires a separate maintainer release.

## License

You can use the runtime in free and paid products, including proprietary plugins. Keep the [MIT copyright and permission notice](LICENSE) with copies or substantial portions. The SDK grant covers the SDK itself. Check the licenses of any host code, course material or artwork you bundle separately.

See the [license map](LICENSE-MAP.md) for the boundary between the MIT runtime and explicitly marked premium add-ons. See [NOTICE](NOTICE), the [trademark policy](TRADEMARKS.md) and the [contributor agreement](CLA.md).
