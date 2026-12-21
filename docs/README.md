# Documentation

Guides for `@linearbits/runtime`, the public mirror of the LinearBits animation runtime.

## Guides

| Concern | Document |
| --- | --- |
| What the package does, install and first example | [README](../README.md) |
| Exports, signatures, props, class names | [API reference](API.md) |
| Trace model, entry points, boundaries, mirror, releases | [Architecture](ARCHITECTURE.md) |
| What the npm package contains | [Package README](../packages/anim-runtime/README.md) |
| What each check script does | [Scripts](../scripts/README.md) |

## Project

| Concern | Document |
| --- | --- |
| Proposing a change | [Contributing](../CONTRIBUTING.md) |
| Getting help | [Support](../SUPPORT.md) |
| Reporting a vulnerability | [Security](../SECURITY.md) |
| Rules for coding agents and the mirror | [AGENTS.md](../AGENTS.md) |
| Which license covers what | [License map](../LICENSE-MAP.md) |

## Verification commands

Run `make help` from the repository root for all targets. Each one checks for the Node.js version in `.nvmrc`.

- `make arch`: dependency boundary, cycle detection, document links and file sizes (`scripts/check-arch.mjs`)
- `make typecheck`: TypeScript check for `@linearbits/runtime`
- `make test`: Vitest unit tests
- `make build` and `make verify-package`: compile the package, then validate the packed archive
- `make check`: `arch`, `typecheck`, `test` and `build`

## Images

- `docs/insertion-sort.png`, `docs/insertion-sort-mobile.png`: captures of the sorting example
- `docs/showcase/`: illustrations used in the README
