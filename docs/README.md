# Documentation Index — `linear-runtime`

Canonical documentation map for the public `@linearbits/runtime` animation engine mirror (`packages/anim-runtime/`) and examples.

## Core Guides

| Concern | Document |
| --- | --- |
| Repository overview & usage guide | [README.md](../README.md) |
| Agent & mirror sync contract | [AGENTS.md](../AGENTS.md) |
| Runtime package README | [packages/anim-runtime/README.md](../packages/anim-runtime/README.md) |
| Contributing guidelines | [CONTRIBUTING.md](../CONTRIBUTING.md) |
| License mapping | [LICENSE-MAP.md](../LICENSE-MAP.md) |
| Security policy | [SECURITY.md](../SECURITY.md) |

## Verification Commands

Run `make help` from the repository root for all targets:

- `make arch` — runtime dependency boundary, cycle detection, doc links, and file-size ratchet (`scripts/check-arch.mjs`)
- `make typecheck` — TypeScript check for `@linearbits/runtime`
- `make test` — Vitest unit test suite
- `make build` / `make verify-package` — compile distribution output and validate tarball exports
- `make check` — full gate (`arch`, `typecheck`, `test`, `build`)

## Visual Assets

- `docs/insertion-sort.png`, `docs/insertion-sort-mobile.png` — sorting example captures
- `docs/showcase/` — repository showcase illustrations
