# Contributing to LinearBits Runtime

Thank you for helping improve `@linearbits/runtime`.

## How changes land

`packages/` is mirrored from the [main LinearBits platform repository](https://github.com/LinearBits/linear-bits/tree/main/packages/anim-runtime). Pull requests and issues are welcome here; accepted package changes are applied upstream and arrive in the next sync (which also rewrites the internal package name to the `@linearbits` scope). Changes to root files (workflows, `docs/`, `examples/`, `scripts/` and the workspace `package.json`) live directly in this repository.

## Propose a change

1. Fork the repository and branch from `main`.
2. Install Node.js `24.19.0` (see `.nvmrc`) and run `npm ci`.
3. Make focused, clean edits with tests covering any changed behavior.
4. Run the same checks as CI:

```bash
npm run check
npm run verify:package
```

`npm run check` covers import boundaries, document links, types, tests and the build. The [architecture guide](docs/ARCHITECTURE.md#verification) says what each check proves.

5. Open a pull request describing what changed, why, and how it was tested.

## Contributor agreement

Before your first pull request can merge, you sign the [LinearBits Contributor Assignment Agreement](CLA.md) using the acceptance instructions in the agreement. It assigns the copyright in your contribution to LinearBits and grants you back a license to use your own work. LinearBits then publishes it under the MIT License. If you contribute for an employer, make sure you are allowed to sign for it.

If no bot responds, follow the **How to accept** section of [CLA.md](CLA.md) and link to your acceptance comment or arrange a paper signature as described there. Maintainers verify the agreement before merging a contribution.

Mark anything you did not write yourself with its source and license. Do not submit material you do not have the right to contribute.

## Conduct and security

Everyone participating follows the [Code of Conduct](CODE_OF_CONDUCT.md). Report security vulnerabilities privately via [SECURITY.md](SECURITY.md).

## Review and merge

Open a focused pull request against `main`. Use a title that will make sense in the commit history. Link the issue, explain the trade-offs and include the checks you ran, their results and any gaps.

- A [code owner](.github/CODEOWNERS) reviews the change. A new change to the diff dismisses stale approvals.
- Resolve review conversations before merging. If an administrator is the only eligible reviewer and wrote the change, they can use the review exception on the pull request and record the reason there.
- Squash the pull request into one commit. GitHub removes the merged branch in this repository. Direct pushes, force pushes and deletion of the default branch are blocked.
- Treat `v*` and `release/*` tags as permanent. Publish a new version to correct a release.

See [Support](SUPPORT.md) for questions, the [code of conduct](CODE_OF_CONDUCT.md) for participation standards and the [security policy](SECURITY.md) for confidential reports.
