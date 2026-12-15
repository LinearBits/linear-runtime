# Contributing to LinearBits Runtime

Thank you for helping improve `@linearbits/runtime`.

## How changes land

`packages/` is mirrored from the main LinearBits platform repository. Pull requests and issues are welcome here; accepted package changes are applied upstream and arrive in the next sync (which also rewrites the internal package name to the `@linearbits` scope). Changes to root files (workflows, documentation, and the workspace `package.json`) live directly in this repository.

## Propose a change

1. Fork the repository and branch from `main`.
2. Install Node.js `24.19.0` (see `.nvmrc`) and run `npm ci`.
3. Make focused, clean edits with tests covering any changed behavior.
4. Verify everything passes cleanly:

```bash
npm run typecheck
npm test
npm run build
```

5. Open a pull request describing what changed, why, and how it was tested.

## Contributor agreement

Before your first pull request can merge, you sign the [LinearBits Contributor Assignment Agreement](CLA.md) by posting the comment the CLA bot asks for. It assigns the copyright in your contribution to LinearBits and grants you back a license to use your own work. LinearBits then publishes it under the MIT License. If you contribute for an employer, make sure you are allowed to sign for it.

Mark anything you did not write yourself with its source and license. Do not submit material you do not have the right to contribute.

## Conduct and security

Everyone participating follows the [Code of Conduct](CODE_OF_CONDUCT.md). Report security vulnerabilities privately via [SECURITY.md](SECURITY.md).
