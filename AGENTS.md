# linear-runtime agent contract

These instructions apply to every AI or automation agent working in this repository. The host platform's contract in [LinearBits](https://github.com/LinearBits/linear-bits-oss/blob/main/AGENTS.md) also applies.

This repository is the public mirror of the animation runtime (`@linearbits/runtime`, from `packages/anim-runtime` in linear-bits). `@linearbits/plugin-sdk` is retired; its pack contract lives in the host's `@linearbits/sdk`.

## Rules

- Don't edit mirrored files here. Change `../linear-bits-oss/packages/anim-runtime`, then run `make workspace-sync` in `../linear-bits-oss`; `node scripts/workspace/sync-workspace.mjs --check` there fails while the mirror drifts.
- Files that exist only here (README, licensing, workspace config) may be edited directly.
- Run `npm run typecheck`, `npm test` and `npm run build` before handoff.
- Stage by explicit path, never commit secrets, and never push or publish without the maintainer's go-ahead.
