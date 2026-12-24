# Valibot IR website

Run `pnpm install --frozen-lockfile` at the repository root, then `pnpm site:preview`. Open [the English homepage](http://127.0.0.1:4173/) or [the Persian homepage](http://127.0.0.1:4173/fa/). Run `pnpm site:build` after edits and refresh the browser.

The build writes the homepages, documentation indexes and individual reference pages to `website/dist` and uses the existing development dependency on esbuild. The local demo bundles the public exports from this checkout. Keep this preview local until the site can use the latest stable npm package and verified installation instructions.

## Add a validator page

Start at [the English index](http://127.0.0.1:4173/docs/) or [the Persian index](http://127.0.0.1:4173/fa/docs/). Add a bilingual entry in `scripts/site/catalog.ts` with synthetic valid and invalid samples. Describe new lookup functions in `helpers.ts` and schema options in `reference.ts`.

Run `pnpm site:build`. The build compares the catalog to the runtime exports, checks valid and invalid fixtures in both languages and type-checks the copyable examples. A page only appears if its schema is available in this checkout.

## Check the mobile example

1. Visit `/docs/mobile/` and switch languages. Confirm that the equivalent Persian page opens, the layout mirrors and the code stays left to right.
2. Use Tab to reach the input. Toggle digit conversion with Space. The parsed output should change between Persian and ASCII digits while the input stays unchanged.
3. Require a leading zero and try the international example. It should fail. Switch back to all formats and confirm it passes.
4. Copy the schema. Check that the selected options appear and the entered phone number does not.
5. Check the browser network panel while typing. The demo should send no requests.

The self-hosted Manrope and Vazirmatn variable fonts come from Fontsource. Their SIL Open Font Licenses are in `fonts/`.

## Validator explorer

Open [Playground](http://127.0.0.1:4173/playground/) or [آزمایشگاه](http://127.0.0.1:4173/fa/playground/). Each reference links to its own explorer route. Changing the validator loads its default examples. Reset restores the options while keeping the current input.

The explorer builds the live schema and copyable TypeScript from the same configuration. Test values are kept out of the generated schema and the URL. The site build type-checks a configured example for every available validator in both languages.

Check a mobile number with and without digit conversion, test a mismatched pair of bill and payment IDs, and set a minimum amount above the maximum. Invalid limits should disable copying until corrected.

## Form builder

Open [Form builder](http://127.0.0.1:4173/playground/form/) or [فرم‌ساز](http://127.0.0.1:4173/fa/playground/form/). Start with the registration example and try an invalid national code. The error should appear beside that field and the parsed object should disappear. Restore the valid sample and compare the output with `v.safeParse(schema, input)` using the copied TypeScript.

Add a field, rename it and select a validator. Changing validators resets that field’s sample and settings. Duplicate or empty names, reserved object keys and invalid limits disable copying. Field names and options appear in the schema. Test values stay in memory and disappear on reload.
