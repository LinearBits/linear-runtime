# Scripts Index (`linear-runtime/scripts/`)

| Path | Purpose |
| --- | --- |
| `check-arch.mjs` | Runtime dependency boundary, cycle detection, doc link verification, and file-size ratchet (`make arch`) |
| `fileSizeRatchet.mjs` | Shrink-only ceiling table for `@linearbits/runtime` production files (>600 LOC) |
| `verify-package.mjs` | Validates the packed `@linearbits/runtime` npm tarball exports and entrypoints (`make verify-package`) |
