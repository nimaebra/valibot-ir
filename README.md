# valibot-ir

Validate Iranian identifiers, look up bank and contact details, and parse Persian amounts with [Valibot](https://valibot.dev). All checks run locally. The package ships ES modules, CommonJS and TypeScript declarations.

## Install

```sh
pnpm add valibot valibot-ir
```

Use Valibot 1.2 or later in the 1.x series. Import individual functions so bundlers can drop unused domains.

## Validate a form

```ts
import * as v from 'valibot';
import { mobile, vNationalCode, normalizeDigits, isNationalCode } from 'valibot-ir';

const form = v.object({
  id: vNationalCode(),
  phone: v.pipe(v.string(), normalizeDigits(), mobile({ strictZero: true })),
});

type Form = v.InferOutput<typeof form>;
const result = v.safeParse(form, { id: '۱۲۳۴۵۶۷۸۹۱', phone: '۰۹۱۲۱۲۳۴۵۶۷' });
if (result.success) {
  // result.output.id is '۱۲۳۴۵۶۷۸۹۱'
  // result.output.phone is '09121234567'
}

isNationalCode('1234567891'); // true
```

Use strings for identifiers to retain leading zeros. Validators accept Persian, Arabic and ASCII digits. A string check returns the original spelling, including accepted separators. To convert digits explicitly, use `normalizeDigits()` in a pipeline or `toEnglishDigits(value)` directly. `normalizeText()` and `verifyAndNormalize(value)` also convert Arabic kaf and yeh to Persian forms.

## API

Ready-made schemas start with a lowercase `v`. Pipeline actions use the same name without the prefix. For example, `v.pipe(v.string(), nationalCode())` and `vNationalCode()` use the same check. Standalone predicates take a string and return a boolean.

| Schema           | Action          | Standalone check                                     | Lookup                           |
| ---------------- | --------------- | ---------------------------------------------------- | -------------------------------- |
| `vNationalCode`  | `nationalCode`  | `isNationalCode`, `isMelliCode`                      |                                  |
| `vLegalEntityId` | `legalEntityId` | `isShenaseMelli`                                     |                                  |
| `vPassport`      | `passport`      | `isPassport`                                         |                                  |
| `vMobile`        | `mobile`        | `isIranianMobile`                                    | `getMobileOperator`              |
| `vLandline`      | `landline`      | `isLandline`                                         | `getLandlineInfo`                |
| `vPostalCode`    | `postalCode`    | `isPostalCode`                                       | `getPostalCodeInfo`              |
| `vCardNumber`    | `cardNumber`    | `isCardNumber`                                       | `getBankInfo`                    |
| `vSheba`         | `sheba`         | `isSheba`                                            | `getFinancialInfo`               |
| `vFinancial`     | `financial`     | `isFinancialValue`                                   | `getFinancialInfo`               |
| `vBillId`        | `billId`        | `isBillIdValid`                                      | `getBillInfo`                    |
| `vPaymentId`     | `paymentId`     | `isPaymentId`, `isPaymentIdValid(paymentId, billId)` | `getBillInfo(billId, paymentId)` |
| `vPlateNumber`   | `plateNumber`   | `isPlateNumber`                                      | `getPlateInfo`                   |
| `vJalaliDate`    | `jalaliDate`    | `isJalaliDate`                                       | `getJalaliDateInfo`              |
| `vCryptoAddress` | `cryptoAddress` | `isCryptoAddress(address, ticker?)`                  | `getCryptoInfo`                  |

### Options and errors

- Messages default to Persian. Pass `{ locale: 'en' }` for English or `{ message: 'Check the number' }` to override a rule. In a custom pipeline, the initial `v.string()` controls type errors.
- `mobile({ strictZero: true })` requires the leading zero. Use `false` for the ten-digit form. The default `'optional'` also accepts the `+98` prefix.
- `cryptoAddress({ ticker: 'BTC' })` restricts the network. The other options are `'ETH'` and `'TRX'`. Address checks cover Bitcoin mainnet, Ethereum and Tron formats. Use normalized ASCII for downstream address handling.
- Jalali dates use a four-digit year with slash, dot or hyphen separators. Leap years follow the reference's 33-year cycle approximation.

### Metadata and paired checks

```ts
import * as v from 'valibot';
import { getBankInfo, getFinancialInfo, getBillInfo, vBillPayment } from 'valibot-ir';

getBankInfo('603799')?.name; // 'Melli'
getFinancialInfo('IR380570036181016016016101')?.bank?.name; // 'Pasargad'

const bill = v.parse(vBillPayment(), { billId: '7069335002224', paymentId: '139540469' });
getBillInfo(bill.billId, bill.paymentId)?.amount; // 1395000
```

A payment ID alone can only pass a 6–13 digit format check. Use the paired schema for checksum validation. A mismatch attaches an issue to `paymentId`.

Lookups can return `null`, an unknown classification or a result with `isValid: false`. Check the relevant predicate before relying on a partial match. Bank prefixes, mobile operators and locations reflect static tables and may be incomplete or outdated. Checks cannot establish ownership, current service, deliverability or account existence. Logo fields contain external URLs. The library never fetches them.

### Currency

```ts
import * as v from 'valibot';
import { vCurrencyRich, vToman, numberToText } from 'valibot-ir';

v.parse(vToman({ min: 1, max: 5000 }), '۲٬۵۰۰'); // 2500
v.parse(vCurrencyRich(), 'دو هزار و پانصد');
// { value: 2500, formatted: '2,500', text: 'دو هزار و پانصد' }
numberToText(2500); // 'دو هزار و پانصد'
```

`toman()`, `rial()` and `currencyRich()` transform strings or numbers. The schemas `vToman()`, `vRial()` and `vCurrencyRich()` accept either input type. Toman and Rial are aliases and do no unit conversion. Both default to a minimum of zero. Rich output accepts negative values by default. Bounds are inclusive and magnitude is limited to `Number.MAX_SAFE_INTEGER`. Decimal inputs use JavaScript number precision.

`transformToCurrency` returns a number or `null`. `formatCurrency` formats with commas. Persian word parsing supports common scales including همت and تریلیون. Use `numberToText` on validated amounts within the safe range.

## Project

See the [Zod IR migration guide](MIGRATION.md) and [contributor guide](CONTRIBUTING.md).

MIT. Adapted from [Zod IR](https://github.com/Reza-kh80/zod-ir) by Reza Kheradmandi. The upstream project credits [Zegond](https://github.com/zegond) for bank and operator logos. Logos remain with their respective owners and are linked only.
