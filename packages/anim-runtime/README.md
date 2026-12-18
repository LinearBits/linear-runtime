# `@linearbits/runtime`

Shared visualization and step-player runtime for Linear Pad algorithm plugins and course packs. Licensed under **MIT** (`LICENSE`).

## Entrypoints

| Import path                           | Purpose                                                                    |
| ------------------------------------- | -------------------------------------------------------------------------- |
| `@linearbits/runtime`                | `definePlugin`, trace player primitives, board helpers, and prep utilities |
| `@linearbits/runtime/core/types`     | `ProblemPlugin`, `CanvasMode`, and step trace contracts                    |
| `@linearbits/runtime/core/usePlayer` | Frame playback hook (`usePlayer`)                                          |
| `@linearbits/runtime/board`          | Interactive 2D/structured board surfaces                                   |
| `@linearbits/runtime/viz`            | Reusable array, pointer, tree, graph, and matrix visualization primitives  |
| `@linearbits/runtime/effects`        | Declarative step transition and highlight effects                          |

The Linear Pad platform's _Extending Linear Pad_ guide (section 1, "Add a problem") covers scaffolding new algorithm visualizations. Source and releases: <https://github.com/LinearBits/linear-runtime>.
