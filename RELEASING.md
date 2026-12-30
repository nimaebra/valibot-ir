# Releasing valibot-ir

## Verify the release candidate

Use Node.js 24 and the pnpm version pinned in `package.json`. Start from a clean checkout of the reviewed commit on `main`. Confirm that CI passed on that commit and that the version, release notes, [migration guide](MIGRATION.md), MIT notice and data credits are correct.

```sh
git status --short
npm pkg get name version repository.url
npm config get registry
pnpm install --frozen-lockfile
pnpm release:check
```

Expect `valibot-ir`, the intended version, [nimaebra/valibot-ir](https://github.com/nimaebra/valibot-ir) and the public registry at `https://registry.npmjs.org/`. Stop if any value differs or the working tree has changes.

`pnpm release:check` runs lint, formatting, type checks, tests and a build. It requires both READMEs in the npm archive and installs it with `--strict-allow-scripts` against Valibot 1.2.0 and the latest 1.x. Each consumer checks ESM, CommonJS, TypeScript declarations and tree shaking. The final publish command is a dry run.

Before releasing, check the file list for both READMEs, the migration guide, license, package manifest and all root and subpath build outputs in `dist/` (ESM `.mjs`, CommonJS `.cjs`, and `.d.mts`/`.d.cts` declarations, verified automatically by `pnpm test:package`). Stop if either language or any entrypoint is missing. Rerun the frozen install and checks after any change to the candidate.

## Initial manual release (v0.1.0, historical)

The steps below document the completed initial `v0.1.0` publish before npm trusted publishing was enabled. For `v1.0.0` and all subsequent releases, use the trusted publishing workflow below.

1. Run `npm whoami` to confirm the authorized npm account. If authentication fails, sign in with `npm login` and check again. Run `npm view valibot-ir version repository.url`. A 404 alone does not establish ownership. Stop if the name belongs to another project or the version already exists.
2. After approval, an authorized maintainer runs `npm publish --access public --ignore-scripts` from the verified checkout. This publishes the build from the preflight. Do not run it during a rehearsal.
3. Confirm `npm view valibot-ir@0.1.0 version dist.integrity` matches the version and full archive integrity printed by the preflight. Test installation in a separate empty project before adding the npm badge and install commands.
4. Tag the same commit `v0.1.0` and publish the GitHub release notes. The workflow verifies this tag but skips the npm upload for this first version.

## Subsequent releases (`v1.0.0` and later)

Configure [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) for owner `nimaebra`, repository `valibot-ir` and workflow `publish.yml` shortly before the next release. A new configuration expires if it has no successful publish within two days. The GitHub-hosted runner uses OIDC without a stored npm token.

Update the version and release notes, then verify the merged candidate. Create a tag matching the version with a leading `v`. Publishing a stable GitHub Release triggers the live workflow. It reruns CI, checks the tag and publishes with provenance. Prereleases skip the npm upload.

Verify the published version and npm provenance. If a job fails, check whether npm already accepted the version before retrying. Use a new version for corrections.
