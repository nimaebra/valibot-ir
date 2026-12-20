# Contributing to valibot-ir

Use Node.js 24 and the pnpm version pinned in package.json. Run commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm test:package
```

`pnpm check` runs ESLint, Prettier, strict TypeScript checks, Vitest and the build. Use `pnpm format` to apply formatting or `pnpm exec vitest src/contact` for focused tests. Package tests use npm in a temporary directory and need registry access. Run `pnpm test:package 1.2.0` for the minimum supported peer.

## Adding a rule

1. Put the predicate or lookup in `src/<domain>/rules.ts`. Preserve the input of checks and expose conversions separately. Keep reference data in a separate module. Document its source, date and reuse terms.
2. Add the action and schema in `actions.ts`. Prefix schema factories with a lowercase `v`, as in `vMobile()`. Use `mobile()` for the pipeline action. Use the shared `stringRule` helper for string checks. Add Persian and English messages to `src/shared/messages.ts`. Keep user-supplied messages first.
3. Export the public API through `src/index.ts`. Use strict TypeScript for source, tests and executable configuration. Keep Valibot as a peer dependency.
4. Add colocated tests for valid, invalid and boundary inputs. Cover mixed digits, leading zeros and unknown prefixes when relevant. Use synthetic fixtures and never submit customer records. Exercise all three public interfaces in `src/api.test.ts`.
5. Update the README and any migration notes. Include a regression test for behavior changes. For package changes, inspect the tarball and run both peer tests.

## Pull requests

Use a focused branch. Describe the affected rule, expected behavior, evidence for data changes and checks run. Flag breaking changes and new dependencies. Include the pnpm lockfile when dependencies change. Leave generated output out of Git.

See [RELEASING.md](RELEASING.md) for maintainer instructions.
