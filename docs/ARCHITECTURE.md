# Architecture

`@linearbits/runtime` turns a finished algorithm run into something a learner can step through. This guide explains the parts, the boundaries between them and how the source reaches this repository. For signatures and props, see the [API reference](API.md).

## From trace to board

```mermaid
flowchart TB
    subgraph record["Record, once per input"]
        ALG["Algorithm"] -->|"emit(...)"| REC["createRecorder"]
        REC -->|"snapshotState copies the state"| FRAMES["Frame list"]
    end
    subgraph play["Play, once per step"]
        FRAMES -->|"length and identity"| PLAYER["usePlayer"]
        PLAYER -->|"index"| PICK["frames[index]"]
        FRAMES --> PICK
        PICK -->|"state"| BOARD["Board"]
        PICK -->|"move.caption"| CAPTION["Caption"]
        PICK -->|"state"| INSPECT["Inspector"]
    end
    FRAMES -.->|"optional"| FX["applyEffect"]
    FX -.->|"new frame list"| FRAMES
```

1. **Trace.** The algorithm runs to completion and calls `emit` at each step worth showing. A step has a type, a short note, a caption and any state fields that differ from the baseline.
2. **Snapshot.** The recorder merges those fields over the baseline and, from version 0.2.2, deep-copies the result with `structuredClone`. The algorithm can keep mutating its arrays without changing earlier frames.
3. **Playback.** `usePlayer` receives the number of frames and the identity of the list. It owns the index, the timer, speed, direction, repeat segment, breakpoints and bookmarks. It never reads a state.
4. **Board model.** A component reads `frames[index].state` and maps it to props such as `values`, `tone`, `adj` or `pos`. Boards keep no playback state, so the same frame always draws the same picture.

Running the algorithm first has two consequences. Stepping backward is a lookup, not an undo. And a trace costs memory in proportion to its length times the size of its state.

### Why captions live in the frame

The caption is written where the algorithm knows what happened, for example which two values it compared. Text, highlight and data then change together, and an effect that drops or repeats a frame keeps them in step.

### Limits

`createRecorder` stops copying after 5,000 frames or once its copies pass 64 MiB. `recordBoundedFrames` applies the same limits before playback: it drops frames past the first 5,000 and throws when the trace is over 64 MiB. It also rejects a `record` function that returns something other than frames. Use it when a trace comes from user input or from a plugin you did not write. The checks run after `record` returns, so they do not stop a slow or endless function. Both limits are defined in [`recordFrames.ts`](../packages/anim-runtime/src/core/recordFrames.ts).

## Source layout

| Folder in `packages/anim-runtime/src` | Responsibility |
| --- | --- |
| `core/` | Frame and plugin types, `usePlayer`, bounded recording, size estimates |
| `board/` | Components that draw one state |
| `viz/` | Exports `board/` under a second entry point |
| `shared/` | Recorders, graph layouts, the stage and rail kit, inspectors, teaching panels |
| `effects/` | The effect registry. Its `components` folder holds effect controls that are not exported |
| `code/` | Splitting a solution into pieces and joining it again |
| `design/` | Text and layout tokens |
| `utils/` | `cn` |
| `index.ts`, `loader.ts` | The main entry point and the metadata types |

## Entry points

[`package.json`](../packages/anim-runtime/package.json) declares ten: `.`, `./core/types`, `./core/effectTypes`, `./core/usePlayer`, `./core/recordFrames`, `./core/retainedBytes`, `./loader`, `./board`, `./viz` and `./effects`. The [API reference](API.md#entry-points) says what each contains.

Each entry point resolves through three conditions:

| Condition | Target | Used by |
| --- | --- | --- |
| `types` | `dist/**/*.d.ts` | TypeScript |
| `import` | `dist/**/*.js` | Bundlers and Node.js |
| `linearbits-source` | `src/**/*.ts` | Tools in the LinearBits workspace that read the TypeScript source |

There is no `require` condition. The archive contains `dist`, `src` without tests, the README and the license.

## Dependencies and boundaries

| Kind | Packages |
| --- | --- |
| Peer | `react` and `react-dom`, `^18.3.1` or `^19.0.0` |
| Runtime | `clsx`, `lucide-react`, `tailwind-merge` |

[`scripts/check-arch.mjs`](../scripts/check-arch.mjs) enforces the shape of the package:

- Files in `packages/anim-runtime/src` import only the packages above, `react/jsx-runtime`, `node:` modules or files inside the same `src`.
- No import cycles in the package source, `scripts/` or `examples/`.
- No production file over 600 lines. [`fileSizeRatchet.mjs`](../scripts/fileSizeRatchet.mjs) can list an exception with a ceiling that goes down but not up; it lists none today.
- Every relative import in `scripts/` and `examples/` points at a file that exists, as it must in the package source.
- Every relative link in the root, `docs/`, `scripts/` and `packages/` Markdown points at a file and heading that exist.

The runtime makes no network requests and stores nothing. It ships no stylesheet: boards emit class names and read CSS variables, and the host supplies the [styles](API.md#styling-the-boards). `GraphBoard` embeds only the rules for its own animations.

## How this repository follows the platform

The source of truth is `packages/anim-runtime` in [linear-bits](https://github.com/LinearBits/linear-bits/tree/main/packages/anim-runtime). There the package is named `@linear-anim/runtime`.

```mermaid
flowchart LR
    SRC["linear-bits: packages/anim-runtime"] -->|"make workspace-sync"| MIRROR["linear-runtime: packages/anim-runtime"]
    MIRROR -->|"anim-runtime-v* tag"| NPM["npm: @linearbits/runtime"]
    PR["Pull request in linear-runtime"] -.->|"accepted package changes are applied upstream"| SRC
```

- The sync copies the package and rewrites its name to `@linearbits/runtime`.
- `node scripts/workspace/sync-workspace.mjs --check` in linear-bits fails while the two copies differ.
- An edit made directly under `packages/` here would be lost at the next sync. Root files, `docs/`, `examples/`, `scripts/` and the workflows belong to this repository and can be edited here.

See [how changes land](../CONTRIBUTING.md#how-changes-land) before you open a pull request.

## Verification

| Command | Proves |
| --- | --- |
| `npm run arch` | The boundaries above hold |
| `npm run typecheck` | The package compiles under strict TypeScript settings |
| `npm test` | Recorders, the player, boards and teaching panels behave as tested, in happy-dom |
| `npm run build` | `dist` is written and every relative import has an explicit file extension |
| `npm run verify:package` | The packed archive holds only expected files, carries the MIT license and exposes every declared entry point |

Pull requests run all five in [`ci.yml`](../.github/workflows/ci.yml), through the shared [check-workspace action](../.github/actions/check-workspace/action.yml).

## Releases

A maintainer publishes by pushing a tag named `anim-runtime-v<version>`. [`publish.yml`](../.github/workflows/publish.yml) then:

1. Requires the tagged commit to be on `main`.
2. Runs the five checks again.
3. Requires the tag to match the version in `packages/anim-runtime/package.json`.
4. Publishes to npm with provenance, which links the archive to the workflow run that built it.

[`deprecate.yml`](../.github/workflows/deprecate.yml) marks a published version as deprecated. GitHub releases can also attach a package archive, so a version can be available there before it is on npm.
