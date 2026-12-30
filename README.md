# valibot-ir

[![npm version](https://img.shields.io/npm/v/valibot-ir)](https://www.npmjs.com/package/valibot-ir)
[![npm downloads](https://img.shields.io/npm/dm/valibot-ir)](https://www.npmjs.com/package/valibot-ir)
[![CI](https://github.com/nimaebra/valibot-ir/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nimaebra/valibot-ir/actions/workflows/ci.yml)
[![Coverage](https://codecov.io/gh/nimaebra/valibot-ir/graph/badge.svg)](https://codecov.io/gh/nimaebra/valibot-ir)
[![Valibot peer](https://img.shields.io/badge/valibot-%5E1.2.0-1B3B82)](https://valibot.dev)
[![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6)](tsconfig.json)
[![Tree-shakable](https://img.shields.io/badge/tree--shakable-yes-0F7656)](#why-valibot-ir)
[![MIT license](https://img.shields.io/npm/l/valibot-ir)](LICENSE)

**English** · [فارسی](README.fa.md)

**[Live Docs & Playground](https://nimaebra.github.io/valibot-ir/)** · **[Form Builder](https://nimaebra.github.io/valibot-ir/playground/form/)** · **[Migration from Zod IR](MIGRATION.md)**

[Quick start](#quick-start) · [How it works](#how-it-works) · [Validators](#validators) · [Recipes](#recipes) · [Options](#options-and-error-messages) · [Caveats](#important-notes-and-limitations)

Validate Iranian national codes, mobile and landline numbers, Sheba (IBAN), bank cards, utility bills, postal codes, vehicle plates, Jalali dates, Persian text, currency amounts, and crypto wallet addresses with [Valibot](https://valibot.dev). Every check runs locally in your app and leaves your input untouched unless you explicitly normalize it.

```ts
import * as v from 'valibot';
import { getBankInfo, mobile, normalizeDigits, vNationalCode, vPersianText } from 'valibot-ir';

const signup = v.object({
  fullName: vPersianText(),
  nationalCode: vNationalCode(),
  phone: v.pipe(v.string(), normalizeDigits(), mobile({ strictZero: true })),
});

const result = v.safeParse(signup, {
  fullName: 'سارا محمدی',
  nationalCode: '۱۲۳۴۵۶۷۸۹۱',
  phone: '۰۹۱۲۱۲۳۴۵۶۷',
});
// result.output => { fullName: 'سارا محمدی', nationalCode: '۱۲۳۴۵۶۷۸۹۱', phone: '09121234567' }

getBankInfo('603799')?.name; // 'Melli'
```

## Why valibot-ir?

- **22 validators across 7 domains**: Identity, contact and address, banking, bills and payments, amounts, dates/vehicles/Persian text, and crypto wallets.
- **Flexible API surface**: Every rule is available as a standalone Valibot schema (`vMobile`), a pipeline action (`mobile`), and a boolean predicate (`isIranianMobile`), with optional metadata lookups (`getMobileOperator`, `getNationalCodeInfo`).
- **Tree-shakable ESM, CJS & subpath exports**: Ships dual module formats with `sideEffects: false`, strict TypeScript declarations, and per-domain subpaths (`valibot-ir/identity`, `valibot-ir/banking`, etc.). Importing `nationalCode` never pulls in bank tables or crypto hashing.
- **Non-destructive by default**: Checks keep the user's original string (including Persian or Arabic digits) unless you opt into `normalizeDigits()`, `normalizeText()`, `normalizePersianText()`, or `normalizeInput()`.
- **Local-only and bilingual**: Zero network calls, no logo fetching, and built-in Persian (default) and English error messages.

## Quick start

Install `valibot-ir` alongside Valibot 1.x (`>=1.2.0`).

**pnpm**

```sh
pnpm add valibot-ir "valibot@^1.2.0"
```

**npm**

```sh
npm install valibot-ir "valibot@^1.2.0"
```

**yarn**

```sh
yarn add valibot-ir "valibot@^1.2.0"
```

<details>
<summary>Build and try from source</summary>

Use Node.js 24 and pnpm 11.29.1 from the repository root to pack and test a local build inside a temporary project.

```sh
pnpm install --frozen-lockfile
demo=$(mktemp -d)
npm pack --pack-destination "$demo"
cd "$demo"
npm init -y
npm install 'valibot@^1.2.0' ./valibot-ir-*.tgz
```

</details>

## How it works

### Three interfaces per validator

Pick the interface that fits how your code is structured:

| Interface           | Naming pattern | Use when                                                               | Example                                           |
| ------------------- | -------------- | ---------------------------------------------------------------------- | ------------------------------------------------- |
| **Schema**          | `v<Name>()`    | Defining a form or object field directly                               | `vMobile({ strictZero: true })`                   |
| **Pipeline action** | `<name>()`     | Composing with `v.pipe(v.string(), ...)` and transforms                | `v.pipe(v.string(), normalizeDigits(), mobile())` |
| **Predicate**       | `is<Name>()`   | Running a quick boolean check outside Valibot                          | `isIranianMobile('09121234567')`                  |
| **Metadata lookup** | `get<Name>()`  | Reading bank, operator, province, bill, plate, or date info (optional) | `getMobileOperator('09121234567')`                |

```ts
import * as v from 'valibot';
import { isNationalCode, nationalCode, vNationalCode } from 'valibot-ir';

v.safeParse(vNationalCode(), '1234567891').success; // true
v.safeParse(v.pipe(v.string(), nationalCode()), '1234567891').success; // true
isNationalCode('1234567891'); // true
```

### Non-destructive by default & normalization helpers

Validation converts localized digits only internally while evaluating checksums and patterns. Your parsed output preserves the original input unless you apply one of these helpers:

| Helper                      | Kind            | Converts digits | Converts Arabic `ك`/`ي` | Use when                                                                    |
| --------------------------- | --------------- | --------------- | ----------------------- | --------------------------------------------------------------------------- |
| `normalizeDigits()`         | Pipeline action | Yes             | No                      | Converting Persian/Arabic digits to ASCII inside `v.pipe(...)`              |
| `persianDigits()`           | Pipeline action | To Persian      | No                      | Converting ASCII/Arabic digits to Persian inside `v.pipe(...)`              |
| `normalizeText()`           | Pipeline action | Yes             | Yes                     | Normalizing both digits and Arabic keyboard `ك`/`ي` in a pipe               |
| `normalizePersianText()`    | Pipeline action | Yes             | Yes                     | Full cleanup (diacritics, kashida, ZWNJ, spaces) in a pipe                  |
| `normalizeInput(schema)`    | Schema wrapper  | Yes             | Yes                     | Applying text normalization to string inputs before a schema                |
| `preprocessNumber(schema)`  | Deprecated      | Yes             | Yes                     | Alias for `normalizeInput(schema)` kept for backwards compatibility         |
| `toEnglishDigits(value)`    | Standalone fn   | Yes             | No                      | Converting digits to ASCII outside Valibot                                  |
| `toPersianDigits(value)`    | Standalone fn   | To Persian      | No                      | Converting digits to Persian outside Valibot                                |
| `verifyAndNormalize(value)` | Standalone fn   | Yes             | Yes                     | Converting digits and Arabic `ك`/`ي` outside Valibot                        |
| `normalizePersian(value)`   | Standalone fn   | Yes             | Yes                     | Full Persian cleanup (NFC, diacritics, kashida, ZWNJ, trim) outside Valibot |

`normalizeInput(schema)` (and deprecated alias `preprocessNumber`) leaves non-string values untouched and does **not** cast strings into numbers.

### Per-domain subpath imports

Import only the domain you need (in addition to the root `valibot-ir` export): `valibot-ir/shared`, `valibot-ir/identity`, `valibot-ir/contact`, `valibot-ir/banking`, `valibot-ir/billing`, `valibot-ir/currency`, `valibot-ir/date`, `valibot-ir/vehicle`, `valibot-ir/text`, and `valibot-ir/crypto`.

```ts
import { vNationalCode, getNationalCodeInfo } from 'valibot-ir/identity';
import { vSayadId, formatCardNumber, maskCardNumber } from 'valibot-ir/banking';
import { jalaliToGregorian, gregorianToJalali } from 'valibot-ir/date';
```

## Validators

Click any validator name to open its interactive reference and live tester.

### Identity

| Validator                                                                      | Schema           | Action          | Predicate                       | Lookup                | Example         |
| ------------------------------------------------------------------------------ | ---------------- | --------------- | ------------------------------- | --------------------- | --------------- |
| [National code](https://nimaebra.github.io/valibot-ir/docs/national-code/)     | `vNationalCode`  | `nationalCode`  | `isNationalCode`, `isMelliCode` | `getNationalCodeInfo` | `'۱۲۳۴۵۶۷۸۹۱'`  |
| [Legal entity ID](https://nimaebra.github.io/valibot-ir/docs/legal-entity-id/) | `vLegalEntityId` | `legalEntityId` | `isShenaseMelli`                | —                     | `'10100448712'` |
| [Passport number](https://nimaebra.github.io/valibot-ir/docs/passport/)        | `vPassport`      | `passport`      | `isPassport`                    | —                     | `'A12345678'`   |

### Contact and address

| Validator                                                                       | Schema          | Action         | Predicate         | Lookup              | Example                      |
| ------------------------------------------------------------------------------- | --------------- | -------------- | ----------------- | ------------------- | ---------------------------- |
| [Mobile number](https://nimaebra.github.io/valibot-ir/docs/mobile/)             | `vMobile`       | `mobile`       | `isIranianMobile` | `getMobileOperator` | `'۰۹۱۲۱۲۳۴۵۶۷'`              |
| [Landline](https://nimaebra.github.io/valibot-ir/docs/landline/)                | `vLandline`     | `landline`     | `isLandline`      | `getLandlineInfo`   | `'02112345678'`              |
| [Postal code](https://nimaebra.github.io/valibot-ir/docs/postal-code/)          | `vPostalCode`   | `postalCode`   | `isPostalCode`    | `getPostalCodeInfo` | `'1111112345'`               |
| [Post tracking code](https://nimaebra.github.io/valibot-ir/docs/tracking-code/) | `vTrackingCode` | `trackingCode` | `isTrackingCode`  | —                   | `'123456789012345678901234'` |

### Banking

| Validator                                                               | Schema        | Action       | Predicate          | Lookup                                                | Example                        |
| ----------------------------------------------------------------------- | ------------- | ------------ | ------------------ | ----------------------------------------------------- | ------------------------------ |
| [Bank card](https://nimaebra.github.io/valibot-ir/docs/card-number/)    | `vCardNumber` | `cardNumber` | `isCardNumber`     | `getBankInfo`, `formatCardNumber`, `maskCardNumber`   | `'6274-1219-4006-7465'`        |
| [Sheba (IBAN)](https://nimaebra.github.io/valibot-ir/docs/sheba/)       | `vSheba`      | `sheba`      | `isSheba`          | `getBankFromSheba`, `formatSheba`, `getFinancialInfo` | `'IR380570036181016016016101'` |
| [Card or Sheba](https://nimaebra.github.io/valibot-ir/docs/financial/)  | `vFinancial`  | `financial`  | `isFinancialValue` | `getFinancialInfo`                                    | `'6274121940067465'`           |
| [Sayad cheque ID](https://nimaebra.github.io/valibot-ir/docs/sayad-id/) | `vSayadId`    | `sayadId`    | `isSayadId`        | —                                                     | `'1234567890123456'`           |

### Bills and payments

| Validator                                                                        | Schema         | Action      | Predicate                             | Lookup                           | Example                                               |
| -------------------------------------------------------------------------------- | -------------- | ----------- | ------------------------------------- | -------------------------------- | ----------------------------------------------------- |
| [Bill ID](https://nimaebra.github.io/valibot-ir/docs/bill-id/)                   | `vBillId`      | `billId`    | `isBillIdValid`                       | `getBillInfo`                    | `'7069335002224'`                                     |
| [Payment ID](https://nimaebra.github.io/valibot-ir/docs/payment-id/)             | `vPaymentId`   | `paymentId` | `isPaymentId`                         | `getBillInfo`                    | `'139540469'`                                         |
| [Bill and payment IDs](https://nimaebra.github.io/valibot-ir/docs/bill-payment/) | `vBillPayment` | —           | `isPaymentIdValid(paymentId, billId)` | `getBillInfo(billId, paymentId)` | `{ billId: '7069335002224', paymentId: '139540469' }` |

### Amounts

| Validator                                                                     | Schema          | Action         | Predicate | Lookup / helpers                                                    | Example             |
| ----------------------------------------------------------------------------- | --------------- | -------------- | --------- | ------------------------------------------------------------------- | ------------------- |
| [Toman](https://nimaebra.github.io/valibot-ir/docs/toman/)                    | `vToman`        | `toman`        | —         | `transformToCurrency`, `numberToText`, `tomanToRial`, `rialToToman` | `'۲٬۵۰۰'`           |
| [Rial](https://nimaebra.github.io/valibot-ir/docs/rial/)                      | `vRial`         | `rial`         | —         | `transformToCurrency`, `formatCurrency`                             | `'دو هزار و پانصد'` |
| [Formatted amount](https://nimaebra.github.io/valibot-ir/docs/currency-rich/) | `vCurrencyRich` | `currencyRich` | —         | `formatCurrency`, `numberToText`                                    | `'۲٫۵ میلیون'`      |

### Dates, vehicles and Persian text

| Validator                                                                        | Schema             | Action            | Predicate                          | Lookup                                                                           | Example        |
| -------------------------------------------------------------------------------- | ------------------ | ----------------- | ---------------------------------- | -------------------------------------------------------------------------------- | -------------- |
| [Jalali date](https://nimaebra.github.io/valibot-ir/docs/jalali-date/)           | `vJalaliDate`      | `jalaliDate`      | `isJalaliDate`, `isJalaliLeapYear` | `getJalaliDateInfo`, `jalaliToGregorian`, `gregorianToJalali`, `toGregorianDate` | `'۱۴۰۳/۱۲/۳۰'` |
| [Vehicle plate](https://nimaebra.github.io/valibot-ir/docs/plate-number/)        | `vPlateNumber`     | `plateNumber`     | `isPlateNumber`                    | `getPlateInfo`                                                                   | `'12ب345-11'`  |
| [Motorcycle plate](https://nimaebra.github.io/valibot-ir/docs/motorcycle-plate/) | `vMotorcyclePlate` | `motorcyclePlate` | `isMotorcyclePlate`                | `getMotorcyclePlateInfo`                                                         | `'123-45678'`  |
| [Persian text](https://nimaebra.github.io/valibot-ir/docs/persian-text/)         | `vPersianText`     | `persianText`     | `isPersianText`                    | `normalizeText`, `verifyAndNormalize`                                            | `'محمد‌رضا'`   |

### Crypto wallets

| Validator                                                                    | Schema           | Action          | Predicate                         | Lookup          | Example                                |
| ---------------------------------------------------------------------------- | ---------------- | --------------- | --------------------------------- | --------------- | -------------------------------------- |
| [Wallet address](https://nimaebra.github.io/valibot-ir/docs/crypto-address/) | `vCryptoAddress` | `cryptoAddress` | `isCryptoAddress(value, ticker?)` | `getCryptoInfo` | `'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'` |

## Recipes

### 1. Registration form with selective normalization

Keep strings for identifiers so leading zeros survive. Normalize only the fields you want converted.

```ts
import * as v from 'valibot';
import { mobile, normalizeDigits, normalizeText, persianText, vNationalCode } from 'valibot-ir';

const registration = v.object({
  fullName: v.pipe(v.string(), normalizeText(), persianText()),
  id: vNationalCode(),
  phone: v.pipe(v.string(), normalizeDigits(), mobile({ strictZero: true })),
});

type Registration = v.InferOutput<typeof registration>;

const parsed = v.safeParse(registration, {
  fullName: 'على كريمى',
  id: '۱۲۳۴۵۶۷۸۹۱',
  phone: '۰۹۱۲۱۲۳۴۵۶۷',
});

if (parsed.success) {
  const data: Registration = parsed.output;
  console.log(data);
  // { fullName: 'علی کریمی', id: '۱۲۳۴۵۶۷۸۹۱', phone: '09121234567' }
} else {
  console.log(parsed.issues[0].message);
}
```

### 2. Look up a bank or verify a bill payment pair

`vPaymentId()` checks only the 6–13 digit format. Use `vBillPayment()` to verify that `paymentId` matches the `billId` checksum (mismatches report an issue on `paymentId`). For the boolean helper, pass `paymentId` first: `isPaymentIdValid(paymentId, billId)`. For `getBillInfo`, pass `billId` first.

```ts
import * as v from 'valibot';
import { getBankInfo, getBillInfo, getFinancialInfo, vBillPayment } from 'valibot-ir';

getBankInfo('603799')?.name; // 'Melli'
getFinancialInfo('IR380570036181016016016101')?.bank?.name; // 'Pasargad'

const bill = v.parse(vBillPayment(), {
  billId: '7069335002224',
  paymentId: '139540469',
});
getBillInfo(bill.billId, bill.paymentId)?.amount; // 1395000
```

### 3. Parse Persian amounts and spell them in words

`vToman()` and `vRial()` parse numbers, grouped strings, or Persian words without converting between units. Both default to `min: 0`. Use `vCurrencyRich()` to receive `{ value, formatted, text }` (negative values allowed by default).

```ts
import * as v from 'valibot';
import { numberToText, vCurrencyRich, vToman } from 'valibot-ir';

v.parse(vToman({ min: 1, max: 5000 }), '۲٬۵۰۰'); // 2500
v.parse(vCurrencyRich(), 'دو هزار و پانصد');
// { value: 2500, formatted: '2,500', text: 'دو هزار و پانصد' }
numberToText(2500); // 'دو هزار و پانصد'
```

`transformToCurrency` returns a `number | null` and understands scales such as `همت` and `تریلیون`. Use `formatCurrency` for comma grouping and `numberToText` for safe integer amounts.

### 4. Validate Persian text with digits or punctuation

Comparison uses Unicode NFC so both composed and decomposed forms of `آرش` pass. Spaces, ZWNJ (half-spaces) between letters, and Arabic `ك`/`ي` are accepted while Latin letters, diacritics, tabs, and newlines are rejected.

```ts
import * as v from 'valibot';
import { isPersianText, persianText, vPersianText } from 'valibot-ir';

isPersianText('محمد‌رضا'); // true
isPersianText('پلاک ۱۲'); // false

v.parse(vPersianText({ allowDigits: true }), 'پلاک ۱۲'); // 'پلاک ۱۲'
v.parse(v.pipe(v.string(), persianText({ allowPunctuation: true })), 'سلام، خوبی؟'); // 'سلام، خوبی؟'
v.parse(vPersianText({ allowDigits: true, allowPunctuation: true }), 'پلاک ۱۲، واحد ۳');
```

## Options and error messages

| Option               | Applies to                                          | Default                                                    | Values / behavior                                                                                                |
| -------------------- | --------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `locale`             | All validators                                      | `'fa'`                                                     | `'fa'` or `'en'` built-in error messages                                                                         |
| `message`            | All validators                                      | `undefined`                                                | Custom error message string or callback overriding `locale`                                                      |
| `strictZero`         | `vMobile`, `mobile`                                 | `'optional'`                                               | `'optional'` accepts `09...`, `9...`, `+989...`, `00989...`; `true` requires `09...`; `false` requires 10 digits |
| `allowSeparators`    | `vMobile`, `vLandline`, `vSayadId`, `vTrackingCode` | `false`                                                    | Ignore spaces and hyphens during validation                                                                      |
| `strict`             | `vPostalCode`, `postalCode`                         | `false`                                                    | Apply stricter Iran Post digit rules                                                                             |
| `allowHyphen`        | `vPostalCode`, `postalCode`                         | `false`                                                    | Allow `12345-67890` hyphenated postal codes                                                                      |
| `allowInternational` | `vLandline`, `landline`                             | `false`                                                    | Accept `+98` and `0098` country prefixes on landlines                                                            |
| `ticker`             | `vCryptoAddress`, `cryptoAddress`                   | `undefined`                                                | `'BTC'`, `'ETH'`, or `'TRX'`; omit to allow all three mainnets                                                   |
| `min`, `max`         | `vToman`, `vRial`, `vCurrencyRich`, `vJalaliDate`   | `0` / `-MAX_SAFE_INTEGER` (amounts) or `undefined` (dates) | Inclusive numeric bounds for amounts, or inclusive Jalali date strings for `vJalaliDate`                         |
| `allowDigits`        | `vPersianText`, `persianText`                       | `false`                                                    | Accept Persian, Arabic, and ASCII digits                                                                         |
| `allowPunctuation`   | `vPersianText`, `persianText`                       | `false`                                                    | Accept `،؛؟«»….,;:!?()-`                                                                                         |

In a `v.pipe(v.string(), action())` chain, pass type-error messages to the leading `v.string()`.

## Important notes and limitations

- **Use strings for identifiers**: Passing numbers strips leading zeros from national codes, mobile numbers, postal codes, and landlines.
- **Validate before looking up metadata**: Prefix tables can be incomplete or outdated. A lookup can return `null`, an unknown classification, or `isValid: false`.
- **Format does not prove ownership**: Prefixes and checksums cannot verify account existence, active SIM carriers, company registration, wallet balances, or postal deliverability.
- **No network requests**: The library never downloads logo URLs or calls external services.
- **Jalali leap years & dates**: Requires a four-digit year (`0001`–`3177`) with consistent `/`, `.`, or `-` separators. Leap-year checks and Gregorian conversion use Borkowski's exact algorithm; `gregorianToJalali` returns `null` for dates outside Jalali years `0001`–`3177`.
- **Format-only identifiers**: `vPassport`, `vPaymentId`, `vSayadId`, and `vTrackingCode` verify format only because no public client-side checksum exists.
- **Safe numeric bounds**: Currency amounts must stay within `Number.MAX_SAFE_INTEGER`; decimals follow JavaScript number precision.
- **Wallet normalization**: Convert crypto addresses to normalized ASCII before forwarding them to wallets or RPC calls.

## Project

[Live Docs](https://nimaebra.github.io/valibot-ir/) · [Playground](https://nimaebra.github.io/valibot-ir/playground/) · [Form Builder](https://nimaebra.github.io/valibot-ir/playground/form/) · [Migrate from Zod IR](MIGRATION.md) · [Contribute](CONTRIBUTING.md) · [Releasing](RELEASING.md) · [MIT license](LICENSE)

Adapted from [Zod IR](https://github.com/Reza-kh80/zod-ir) by Reza Kheradmandi. The upstream project credits [Zegond](https://github.com/zegond) for bank and operator logos. All logos belong to their respective owners.
