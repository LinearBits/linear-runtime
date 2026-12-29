# linear-runtime agent contract

These instructions apply to every AI or automation agent working in this repository. The host platform's contract in [LinearBits](https://github.com/LinearBits/linear-bits/blob/main/AGENTS.md) also applies.

This repository is the public mirror of the animation runtime (`@linearbits/runtime`, from `packages/anim-runtime` in linear-bits). `@linearbits/plugin-sdk` is retired; its pack contract lives in the host's `@linearbits/sdk`.

## Rules

- Don't edit mirrored files here. Change `../linear-bits/packages/anim-runtime`, then run `make workspace-sync` in `../linear-bits`; `node scripts/workspace/sync-workspace.mjs --check` there fails while the mirror drifts.
- Files that exist only here (README, licensing, workspace config) may be edited directly.
- Run `make check` (`npm run arch && npm run typecheck && npm test && npm run build`) before handoff (`make help` lists all root targets). See [`docs/README.md`](docs/README.md).
- Stage by explicit path, never commit secrets, and never push or publish without the maintainer's go-ahead.

## Cross-repo engineering standards

Follow the canonical [LinearBits cross-repo standards](https://github.com/LinearBits/.github/blob/main/standards/INDEX.md) (local sibling path: `../.github/standards/INDEX.md`).

- Before any non-trivial change or refactor (>1 file, core/shared code, public contract, DB schema, or dependency), read `LLM-PLAYBOOK.md` and write the pre-refactor Change Contract.
- Follow the matching `languages/*.md` guide, `ARCHITECTURE-AND-EXTENSIBILITY.md`, `LOGGING-ERRORS-AND-OBSERVABILITY.md`, and `CANONICAL-LIBRARIES.md`.
- Repo-specific rules in this file narrow or override org defaults only where explicitly stated. Never add unapproved libraries, bypass extension points, or drive-by rewrite unrelated files.
