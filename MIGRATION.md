# Migrating from Zod IR

Reference snapshot [5cc0fa6](https://github.com/Reza-kh80/zod-ir/tree/5cc0fa6d51cac21157c230742aa30ff59caf20bc). Replace `schema.safeParse(input)` with `v.safeParse(schema, input)`. Read `result.output` on success and `result.issues` on failure.

| Zod IR         | valibot-ir schema factory |
| -------------- | ------------------------- |
| zMelliCode     | vNationalCode             |
| zShenaseMelli  | vLegalEntityId            |
| zPassport      | vPassport                 |
| zIranianMobile | vMobile                   |
| zLandline      | vLandline                 |
| zPostalCode    | vPostalCode               |
| zCardNumber    | vCardNumber               |
| zSheba         | vSheba                    |
| zFinancial     | vFinancial                |
| zBillId        | vBillId                   |
| zPaymentId     | vPaymentId                |
| zPlateNumber   | vPlateNumber              |
| zJalaliDate    | vJalaliDate               |
| zCrypto        | vCryptoAddress            |
| zToman         | vToman                    |
| zRial          | vRial                     |
| zCurrencyRich  | vCurrencyRich             |

Use the lowercase `v` prefix for ready-made schemas. For example, `vMobile()` is the schema and `mobile()` is its pipeline action. Use `vBillPayment()` to validate both IDs together. The 27 standalone helpers and 10 public types keep their names. Prefer `normalizeInput(schema)` (with deprecated alias `preprocessNumber(schema)`) to wrap a synchronous Valibot schema, normalize string input, and pass other values through. Use `normalizeDigits()` when you only need digit conversion.

## Intentional differences

- A payment ID must contain digits. `isPaymentIdValid` checks the bill checksum too. An explicitly empty payment ID fails. All-zero bill and payment IDs fail. Malformed bill strings yield no metadata.
- All-zero cards fail. Sheba requires IR and 24 digits after removing separators. Card lookups require 6–16 digits. Prefixes alone can still identify a bank.
- Currency parsing rejects unknown tokens, malformed numeric grouping, invalid decimals and non-finite values. Optional تومان and ریال suffixes are recognized. Zero formats as `0`. Decimal words spell fractional digits. Unsafe magnitudes fail the schemas and `numberToText` throws for finite values outside the safe range.
- Address checks use @scure/base and @noble/hashes. Localized digits are converted for checking. Parsed strings retain their original digits unless a transform was requested.
- A plate must use a letter or the recognized multi-character code الف. Mixed Jalali date separators fail. Invalid months still report the leap status of a parsed year. `gregorianToJalali` returns `null` for dates outside Jalali years `0001`–`3177`. International landline prefixes also work on partial inputs.
- Sheba check digits must fall between 02 and 98. The standalone currency parser returns `null` outside the safe numeric range. Zero scale multipliers stay zero, repeated or ascending scales fail, and grouped or decimal coefficients work with Persian scales.
- Logo URLs use the pinned reference snapshot. Taliya links to its SVG and mobile bills use the available phone icon.
