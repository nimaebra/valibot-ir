# Contributing to valibot-ir

Use Node.js 24 and the pnpm version pinned in package.json. Run commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm hooks:install
pnpm check
pnpm test:coverage
pnpm test:package
```

`pnpm check` runs the same lint, formatting, type, test and build checks as CI. For focused tests, run `pnpm exec vitest src/contact`. Run `pnpm test:coverage` to generate the V8 coverage report in `coverage/`. Package tests use npm in a temporary directory and need registry access. Run `pnpm test:package 1.2.0` for the minimum supported peer.

## Linting and formatting

Use the project's Prettier version as your editor's formatter and enable EditorConfig support for consistent indentation and line endings. Executable tool configs (`commitlint.config.ts`, `lint-staged.config.ts`, `eslint.config.ts`, `tsdown.config.ts`, `vitest.config.ts`, `website/astro.config.ts`) are written in TypeScript. ESLint uses TypeScript project information to check source files, tests, scripts and root TypeScript configuration files.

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

## Git hooks

Run `pnpm hooks:install` once after installing dependencies in a new clone. Run it again from the repository root if hooks stop working. This keeps Git hook setup out of the npm installation process.

- Before a commit, lint-staged runs ESLint fixes on staged TypeScript and Prettier on supported staged files. It stages fixes and restores unstaged edits. Review the diff if a hook fails.
- The commit message hook checks [Conventional Commits](https://www.conventionalcommits.org/). For example, use `fix(mobile): accept the international prefix`.
- Before a push, Husky runs `pnpm typecheck` and `pnpm test`. Run either command directly to reproduce a failure.

## Pull requests

Name your branch `type/short-description`, for example `feat/persian-text` or `docs/bilingual-readme`. Use lowercase letters, digits and single hyphens in the description. Supported types are `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style` and `test`.

Use a Conventional Commit title such as `feat(text): validate Persian text`. CI checks the source branch and PR title, including title edits. It skips intermediate commit messages. Maintainers should squash merge and use the PR title as the commit subject.

Describe the affected rule, expected behavior, evidence for data changes and checks run. Flag breaking changes and new dependencies. Include the pnpm lockfile when dependencies change. Leave generated output out of Git.

See [RELEASING.md](RELEASING.md) for maintainer instructions.
