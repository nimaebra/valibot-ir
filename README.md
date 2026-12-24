# valibot-ir

[![npm version](https://img.shields.io/npm/v/valibot-ir.svg)](https://www.npmjs.com/package/valibot-ir)
[![CI](https://github.com/nimaebra/valibot-ir/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nimaebra/valibot-ir/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**English** · [فارسی](README.fa.md)

Validate Iranian national codes, phone numbers, bank details and Jalali dates with [Valibot](https://valibot.dev). Checks run locally. Keep the original input or explicitly convert Persian and Arabic digits to ASCII.

## Installation

Install `valibot-ir` alongside Valibot 1.x (1.2.0 or later). Run one of these commands in your project.

**npm**

```sh
npm install valibot-ir "valibot@^1.2.0"
```

**pnpm**

```sh
pnpm add valibot-ir "valibot@^1.2.0"
```

**Yarn**

```sh
yarn add valibot-ir "valibot@^1.2.0"
```

<details>
<summary>Build and try the package from source</summary>

Use Node.js 24 and pnpm 11.29.1 to build from a checkout. Run these commands from the repository root. They install the archive in a temporary project with Valibot 1.2 or later in the 1.x series.

```sh
pnpm install --frozen-lockfile
demo=$(mktemp -d)
npm pack --pack-destination "$demo"
cd "$demo"
npm init -y
npm install 'valibot@^1.2.0' ./valibot-ir-*.tgz
```

</details>

## Validate a registration form

Save this example as `form.mts` in your project and run `node form.mts` with Node.js 24. Use strings for identifiers so leading zeros survive.

```ts
import * as v from 'valibot';
import { mobile, normalizeDigits, vNationalCode } from 'valibot-ir';

const registration = v.object({
  id: vNationalCode(),
  phone: v.pipe(v.string(), normalizeDigits(), mobile({ strictZero: true })),
});

type Registration = v.InferOutput<typeof registration>;

function check(phone: string) {
  const result = v.safeParse(registration, { id: '۱۲۳۴۵۶۷۸۹۱', phone });
  if (result.success) {
    const data: Registration = result.output;
    console.log(data.id, data.phone);
  } else {
    console.log(result.issues[0].message);
  }
}

check('۰۹۱۲۱۲۳۴۵۶۷'); // ۱۲۳۴۵۶۷۸۹۱ 09121234567
check('123'); // شماره موبایل نامعتبر است
```

Only the phone number changes. The national code keeps its Persian digits. Use `toEnglishDigits(value)` outside a pipeline. For text, `normalizeText()` and its standalone counterpart `verifyAndNormalize(value)` also convert Arabic kaf and yeh to Persian forms.

## Choose a validator

Use a **schema** for a field, an **action** inside a pipeline, or a **predicate** for a quick yes/no check.

```ts
import * as v from 'valibot';
import { vNationalCode, nationalCode, isNationalCode } from 'valibot-ir';

v.safeParse(vNationalCode(), '1234567891').success; // true
v.safeParse(v.pipe(v.string(), nationalCode()), '1234567891').success; // true
isNationalCode('1234567891'); // true
```

### Identity, vehicles and dates

| Schema           | Action          | Predicate                       | Lookup              |
| ---------------- | --------------- | ------------------------------- | ------------------- |
| `vNationalCode`  | `nationalCode`  | `isNationalCode`, `isMelliCode` | —                   |
| `vLegalEntityId` | `legalEntityId` | `isShenaseMelli`                | —                   |
| `vPassport`      | `passport`      | `isPassport`                    | —                   |
| `vPlateNumber`   | `plateNumber`   | `isPlateNumber`                 | `getPlateInfo`      |
| `vJalaliDate`    | `jalaliDate`    | `isJalaliDate`                  | `getJalaliDateInfo` |

### Phone numbers and postal codes

| Schema        | Action       | Predicate         | Lookup              |
| ------------- | ------------ | ----------------- | ------------------- |
| `vMobile`     | `mobile`     | `isIranianMobile` | `getMobileOperator` |
| `vLandline`   | `landline`   | `isLandline`      | `getLandlineInfo`   |
| `vPostalCode` | `postalCode` | `isPostalCode`    | `getPostalCodeInfo` |

### Banking, bills and wallets

| Schema           | Action          | Predicate                           | Lookup             |
| ---------------- | --------------- | ----------------------------------- | ------------------ |
| `vCardNumber`    | `cardNumber`    | `isCardNumber`                      | `getBankInfo`      |
| `vSheba`         | `sheba`         | `isSheba`                           | `getFinancialInfo` |
| `vFinancial`     | `financial`     | `isFinancialValue`                  | `getFinancialInfo` |
| `vBillId`        | `billId`        | `isBillIdValid`                     | `getBillInfo`      |
| `vPaymentId`     | `paymentId`     | `isPaymentId`                       | `getBillInfo`      |
| `vCryptoAddress` | `cryptoAddress` | `isCryptoAddress(address, ticker?)` | `getCryptoInfo`    |

Use `vFinancial()` for a field that accepts either a card number or a Sheba (Iranian IBAN).

### Persian text

Requires `valibot-ir` 0.2.0 or later. The validator uses Unicode NFC for comparison only. For example, both forms of `آرش` pass whether the first letter is a single character or an alef followed by a combining madda.

Use `vPersianText()` for names and labels. It requires at least one Persian letter and accepts ordinary spaces, half-spaces between letters and Arabic keyboard variants of kaf and yeh. It preserves the input. Add `normalizeText()` to your pipeline if you want to convert those variants and digits.

```ts
import * as v from 'valibot';
import { isPersianText, persianText, vPersianText } from 'valibot-ir';

isPersianText('محمد‌رضا'); // true
isPersianText('پلاک ۱۲'); // false
v.parse(vPersianText({ allowDigits: true }), 'پلاک ۱۲'); // 'پلاک ۱۲'

const greeting = v.pipe(v.string(), persianText({ allowPunctuation: true }));
v.parse(greeting, 'سلام، خوبی؟'); // 'سلام، خوبی؟'
```

Both options default to `false`. Enable them together for inputs such as `پلاک ۱۲، واحد ۳`.

- `allowDigits` accepts Persian, Arabic and ASCII digits.
- `allowPunctuation` accepts `،؛؟«»….,;:!?()-`.

Latin letters, diacritics, tabs and line breaks fail even with both options enabled. This rule checks characters only.

### Options and errors

- **Messages** default to Persian. Pass `{ locale: 'en' }` for English or `{ message: 'Check the number' }` for a custom message. In a pipeline, set type errors on the initial `v.string()`.
- **Mobile numbers** accept `09121234567`, `9121234567` and `+989121234567` by default. Set `strictZero: true` to require the leading zero or `strictZero: false` for exactly ten digits.
- **Jalali dates** require a four-digit year. Use `/`, `.` or `-` as the separator. Leap years use an approximate 33-year cycle.
- **Wallet addresses** support Bitcoin mainnet, Ethereum and Tron. Restrict the check with `cryptoAddress({ ticker: 'BTC' })`, `'ETH'` or `'TRX'`. Use normalized ASCII for subsequent address handling.

## Look up a bank or verify a bill

A payment ID alone only needs 6–13 digits. Use `vBillPayment()` to check the checksum against the bill ID. A mismatch produces an issue on `paymentId`. For a boolean, call `isPaymentIdValid(paymentId, billId)`. The lookup below takes the bill ID first.

```ts
import * as v from 'valibot';
import { getBankInfo, getFinancialInfo, getBillInfo, vBillPayment } from 'valibot-ir';

getBankInfo('603799')?.name; // 'Melli'
getFinancialInfo('IR380570036181016016016101')?.bank?.name; // 'Pasargad'

const bill = v.parse(vBillPayment(), { billId: '7069335002224', paymentId: '139540469' });
getBillInfo(bill.billId, bill.paymentId)?.amount; // 1395000
```

Prefix tables can be incomplete or outdated. A lookup can return `null`, an unknown classification or `isValid: false`. Validate the full input before using metadata. A prefix cannot establish ownership, account existence, active service or deliverability. The library never fetches logo URLs.

## Parse Persian amounts

```ts
import * as v from 'valibot';
import { vCurrencyRich, vToman, numberToText } from 'valibot-ir';

v.parse(vToman({ min: 1, max: 5000 }), '۲٬۵۰۰'); // 2500
v.parse(vCurrencyRich(), 'دو هزار و پانصد');
// { value: 2500, formatted: '2,500', text: 'دو هزار و پانصد' }
numberToText(2500); // 'دو هزار و پانصد'
```

- `vToman()` and `vRial()` both parse strings or numbers and default to a minimum of zero. They preserve the amount without converting units. Use `vCurrencyRich()` for a number, formatted string and Persian words. It accepts negative values by default.
- Pipeline actions are `toman()`, `rial()` and `currencyRich()`. Bounds include both endpoints. Keep absolute values within `Number.MAX_SAFE_INTEGER`. Decimals use JavaScript number precision.
- `transformToCurrency` returns a number or `null` and understands scales such as همت and تریلیون. Use `formatCurrency` for comma separators and `numberToText` for validated amounts in range.

## Project

[Migrate from Zod IR](MIGRATION.md) · [Contribute](https://github.com/nimaebra/valibot-ir/blob/main/CONTRIBUTING.md) · [MIT license](LICENSE)

Adapted from [Zod IR](https://github.com/Reza-kh80/zod-ir) by Reza Kheradmandi. The upstream project credits [Zegond](https://github.com/zegond) for bank and operator logos. Logos belong to their respective owners.
