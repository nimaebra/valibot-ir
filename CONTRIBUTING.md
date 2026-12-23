# Contributing to valibot-ir

Use Node.js 24 and the pnpm version pinned in package.json. Run commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm test:package
```

`pnpm check` runs the same lint, formatting, type, test and build checks as CI. For focused tests, run `pnpm exec vitest src/contact`. Package tests use npm in a temporary directory and need registry access. Run `pnpm test:package 1.2.0` for the minimum supported peer.

## Linting and formatting

Use the project's Prettier version as your editor's formatter and enable EditorConfig support for consistent indentation and line endings. ESLint uses TypeScript project information to check source files, tests, scripts and root TypeScript configuration files.

| Check               | Apply fixes     | Purpose                                                                |
| ------------------- | --------------- | ---------------------------------------------------------------------- |
| `pnpm lint`         | `pnpm lint:fix` | Catch code issues such as unhandled promises. Warnings fail the check. |
| `pnpm format:check` | `pnpm format`   | Apply the same formatting locally and in CI.                           |

Run `pnpm lint:fix` before `pnpm format`, then review the diff. Some lint issues require manual edits.

## Adding a rule

1. Put the predicate or lookup in `src/<domain>/rules.ts`. Preserve the input of checks and expose conversions separately. Keep reference data in a separate module. Document its source, date and reuse terms.
2. Add the action and schema in `actions.ts`. Prefix schema factories with a lowercase `v`, as in `vMobile()`. Use `mobile()` for the pipeline action. Use the shared `stringRule` helper for string checks. Add Persian and English messages to `src/shared/messages.ts`. Keep user-supplied messages first.
3. Export the public API through `src/index.ts`. Use strict TypeScript for source, tests and executable configuration. Keep Valibot as a peer dependency.
4. Add colocated tests for valid, invalid and boundary inputs. Cover mixed digits, leading zeros and unknown prefixes when relevant. Use synthetic fixtures and never submit customer records. Exercise all three public interfaces in `src/api.test.ts`.
5. Update the README and any migration notes. Include a regression test for behavior changes. For package changes, inspect the tarball and run both peer tests.

## Pull requests

Use a focused branch. Describe the affected rule, expected behavior, evidence for data changes and checks run. Flag breaking changes and new dependencies. Include the pnpm lockfile when dependencies change. Leave generated output out of Git.

See [RELEASING.md](RELEASING.md) for maintainer instructions.
