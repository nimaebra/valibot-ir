# Valibot IR website

The documentation and playground website is built as a pnpm workspace package using **Astro**, **React**, **Tailwind CSS v4**, **shadcn/ui** (Radix UI primitives), **Lucide** icons, and self-hosted **Fontsource** variable fonts (`Geist`, `Vazirmatn`, and `JetBrains Mono`).

## Development

Run `pnpm install --frozen-lockfile` from the repository root, then:

```sh
pnpm site:dev
```

For a full verification and production preview (including type-checking all generated TypeScript snippets against the checkout):

```sh
pnpm site:build
pnpm site:preview
```

Open [the English homepage](http://127.0.0.1:4173/) or [the Persian homepage](http://127.0.0.1:4173/fa/).

## Project structure

- `src/layouts/Layout.astro`: Shared document shell, theme persistence, hreflang/canonical metadata, sticky header, footer, and scroll-reveal observer.
- `src/styles/global.css`: Tailwind CSS v4 `@theme inline` tokens for light and dark themes, typography rules, syntax highlighting, and reduced-motion animations.
- `src/components/ui/`: Shared shadcn/ui primitives built on Radix UI and `cva`.
- `src/components/shared/`: Shared `RtlProvider`, `CodeBlock`, and `ValidationResult` components.
- `src/components/home/`: Above-the-fold `HomeWorkbench`, `InterfaceShowcase`, and `InstallTabs`.
- `src/components/docs/`: Interactive `RuleDemo` used across all 19 validator reference pages.
- `src/components/playground/`: Shared `OptionControls`, `ValidatorExplorer`, and `FormBuilder`.
- `src/components/views/`: Bilingual Astro views powering English and Persian routes.
- `src/lib/`: Canonical validator catalog, helper docs, snippet generator, metadata lookup runner, and schema builder.

## Add a validator page

1. Add a bilingual entry to `website/src/lib/catalog.ts` with synthetic valid and invalid samples.
2. Describe any new lookup or helper functions in `website/src/lib/helpers.ts` and live metadata formatting in `website/src/lib/lookup.ts`.
3. Run `pnpm site:build`. `scripts/site/verify.ts` compares the catalog against every public export of `valibot-ir`, validates all fixtures in both languages, and compiles every generated TypeScript snippet with `tsc`.

## GitHub Pages

The public site lives at `https://nimaebra.github.io/valibot-ir/`. It documents one release version at a time. The release build verifies that the checkout version matches the stable npm `latest` tag and bundles that exact published package via Vite alias.

### Rehearse locally

Run `pnpm site:pages:preview` and open [English](http://127.0.0.1:4174/valibot-ir/) or [فارسی](http://127.0.0.1:4174/valibot-ir/fa/). This packs the local checkout into a temporary tarball, verifies all routes/assets/canonicals/sitemap, and never embeds local preview text in production output.

Run `pnpm site:pages:test` for the same checks without starting a server.

### Deploy a stable release

1. Confirm `npm view valibot-ir@latest version` matches `package.json` on `main`.
2. Run `pnpm site:pages` to build against the published npm package.
3. In repository Settings → Pages, choose GitHub Actions as the source and run **Deploy documentation** manually from `main`.
