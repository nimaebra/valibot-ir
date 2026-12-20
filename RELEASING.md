# Releasing valibot-ir

## Before the first release

1. Confirm that package.json points to [nimaebra/valibot-ir](https://github.com/nimaebra/valibot-ir). Check the MIT notice and review the pinned data sources.
2. Verify the npm name and account access. Check `npm whoami` and `npm view valibot-ir`. If an unrelated package owns the name, stop and choose another name or scope.
3. Review the version, migration guide and release notes. Run the preflight checks below. Push the reviewed commit and confirm CI succeeds.
4. If the package has no npm settings yet, publish the first version manually from the verified commit with `npm publish --access public` using an authorized account. This is a live release. Avoid publishing the same version again through GitHub.
5. Configure [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) for GitHub Actions in the package settings. Enter the repository owner, repository name and workflow filename `publish.yml`. The workflow uses a GitHub-hosted runner with OIDC. It needs no stored npm token.

## Preflight

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm test:package 1.2.0
pnpm test:package 1
npm publish --dry-run --ignore-scripts
```

Inspect the package for the four build outputs, package.json, README, migration guide and license. Confirm a clean working tree and the intended registry.

## Subsequent releases

Choose a semantic version, update package.json and document changes. Merge the reviewed release commit after CI passes. Create a tag matching the version with a leading v. Publishing a stable GitHub Release for that tag triggers the live npm workflow. It reruns CI, checks the tag and publishes with provenance. Prereleases are skipped.

Check the published version and npm provenance. If a job fails, check whether npm has already accepted the version before retrying. Use a new version for corrections.
