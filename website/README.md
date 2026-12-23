# Valibot IR website

Run `pnpm install --frozen-lockfile` at the repository root, then `pnpm site:preview`. Open [the English homepage](http://127.0.0.1:4173/) or [the Persian homepage](http://127.0.0.1:4173/fa/). Run `pnpm site:build` after edits and refresh the browser.

The build writes four static pages to `website/dist` and uses the existing development dependency on esbuild. The local demo bundles the public exports from this checkout. Keep this preview local until the site can use the latest stable npm package and verified installation instructions.

## Check the mobile example

1. Visit `/docs/mobile/` and switch languages. Confirm that the equivalent Persian page opens, the layout mirrors and the code stays left to right.
2. Use Tab to reach the input. Toggle digit conversion with Space. The parsed output should change between Persian and ASCII digits while the input stays unchanged.
3. Require a leading zero and try the international example. It should fail. Switch back to all formats and confirm it passes.
4. Copy the schema. Check that the selected options appear and the entered phone number does not.
5. Check the browser network panel while typing. The demo should send no requests.

The self-hosted Manrope and Vazirmatn variable fonts come from Fontsource. Their SIL Open Font Licenses are in `fonts/`.
