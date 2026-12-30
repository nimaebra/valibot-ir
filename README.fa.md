# valibot-ir

[![نسخهٔ npm](https://img.shields.io/npm/v/valibot-ir)](https://www.npmjs.com/package/valibot-ir)
[![تعداد دانلود](https://img.shields.io/npm/dm/valibot-ir)](https://www.npmjs.com/package/valibot-ir)
[![وضعیت CI](https://github.com/nimaebra/valibot-ir/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nimaebra/valibot-ir/actions/workflows/ci.yml)
[![پوشش آزمون](https://codecov.io/gh/nimaebra/valibot-ir/graph/badge.svg)](https://codecov.io/gh/nimaebra/valibot-ir)
[![نسخهٔ Valibot](https://img.shields.io/badge/valibot-%5E1.2.0-1B3B82)](https://valibot.dev)
[![تایپ‌اسکریپت](https://img.shields.io/badge/TypeScript-strict-3178c6)](tsconfig.json)
[![قابلیت tree-shaking](https://img.shields.io/badge/tree--shakable-yes-0F7656)](#چرا-valibot-ir)
[![مجوز MIT](https://img.shields.io/npm/l/valibot-ir)](LICENSE)

[English](README.md) · **فارسی**

<div dir="rtl" lang="fa">

**[مستندات و آزمایشگاه آنلاین](https://nimaebra.github.io/valibot-ir/fa/)** · **[فرم‌ساز](https://nimaebra.github.io/valibot-ir/fa/playground/form/)** · **[مهاجرت از Zod IR](MIGRATION.md)**

[شروع سریع](#شروع-سریع) · [شیوهٔ کار](#شیوهٔ-کار) · [فهرست اعتبارسنج‌ها](#فهرست-اعتبارسنج‌ها) · [نمونه‌های کاربردی](#نمونه‌های-کاربردی) · [تنظیمات](#تنظیمات-و-پیام‌های-خطا) · [محدودیت‌ها](#نکته‌ها-و-محدودیت‌ها)

با [Valibot](https://valibot.dev) کد ملی، شماره موبایل و تلفن ثابت، شبا، شماره کارت، شناسه قبض و پرداخت، کد پستی، پلاک خودرو، تاریخ شمسی، متن فارسی، مبلغ و نشانی کیف پول رمزارز را اعتبارسنجی کنید. تمام بررسی‌ها در همان برنامه انجام می‌شوند و هیچ داده‌ای به سرور دیگری فرستاده نمی‌شود.

</div>

<div dir="ltr">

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

</div>

<div dir="rtl" lang="fa">

## چرا valibot-ir؟

- **۲۲ اعتبارسنج در هفت حوزه**: هویت، تماس و نشانی، بانک، قبض و پرداخت، مبلغ، تاریخ و خودرو و متن فارسی، و کیف پول رمزارز.
- **رابط‌های متنوع**: هر قاعده هم به‌صورت اسکیما (`vMobile`)، هم قاعدهٔ زنجیره (`mobile`) و هم تابع مستقل بولی (`isIranianMobile`) در دسترس است و در کنار آن‌ها توابع اطلاعات تکمیلی (`getMobileOperator`, `getNationalCodeInfo`) قرار دارند.
- **پشتیبانی از tree-shaking، دو قالب ESM/CJS و ورود ماژولی**: با `sideEffects: false`، تعریف نوع دقیق تایپ‌اسکریپت و مسیرهای ماژولی جداگانه (`valibot-ir/identity`، `valibot-ir/banking` و...) منتشر می‌شود. وارد کردن `nationalCode` جدول‌های بانکی یا توابع رمزارز را به خروجی نهایی اضافه نمی‌کند.
- **حفظ ورودی اصلی به‌طور پیش‌فرض**: اگر تبدیل را فعال نکنید، مقدار ورودی با همان رقم‌های فارسی یا عربی برگردانده می‌شود.
- **کاملاً محلی و دوزبانه**: بدون فراخوانی شبکه یا دریافت لوگو، با پیام‌های خطای فارسی (پیش‌فرض) و انگلیسی.

## شروع سریع

بستهٔ `valibot-ir` را همراه با نسخهٔ ۱٫۲٫۰ یا جدیدتر از شاخهٔ ۱ کتابخانهٔ Valibot نصب کنید.

**دستور pnpm**

</div>

<div dir="ltr">

```sh
pnpm add valibot-ir "valibot@^1.2.0"
```

</div>

<div dir="rtl" lang="fa">

**دستور npm**

</div>

<div dir="ltr">

```sh
npm install valibot-ir "valibot@^1.2.0"
```

</div>

<div dir="rtl" lang="fa">

**دستور yarn**

</div>

<div dir="ltr">

```sh
yarn add valibot-ir "valibot@^1.2.0"
```

</div>

<div dir="rtl" lang="fa">

<details>
<summary>ساخت و آزمایش بسته از روی کد منبع</summary>

برای ساخت بسته به Node.js 24 و pnpm 11.29.1 نیاز دارید. دستورهای زیر را از پوشهٔ اصلی مخزن اجرا کنید تا بسته همراه با نسخهٔ سازگار Valibot در یک پروژهٔ موقت نصب شود.

<div dir="ltr">

```sh
pnpm install --frozen-lockfile
demo=$(mktemp -d)
npm pack --pack-destination "$demo"
cd "$demo"
npm init -y
npm install 'valibot@^1.2.0' ./valibot-ir-*.tgz
```

</div>

</details>

## شیوهٔ کار

### سه رابط برای هر اعتبارسنج

بسته به ساختار کد خود می‌توانید از یکی از این چهار نوع تابع استفاده کنید:

| نوع رابط           | الگوی نام‌گذاری | زمان استفاده                                        | نمونه                                             |
| ------------------ | --------------- | --------------------------------------------------- | ------------------------------------------------- |
| **اسکیما**         | `v<Name>()`     | تعریف مستقیم یک فیلد فرم یا شیء                     | `vMobile({ strictZero: true })`                   |
| **قاعدهٔ زنجیره**   | `<name>()`      | ترکیب با تبدیل‌ها درون `v.pipe(v.string(), ...)`    | `v.pipe(v.string(), normalizeDigits(), mobile())` |
| **تابع مستقل**     | `is<Name>()`    | بررسی سریع درست یا نادرست خارج از Valibot           | `isIranianMobile('09121234567')`                  |
| **اطلاعات تکمیلی** | `get<Name>()`   | خواندن نام بانک، اپراتور، استان، قبض، پلاک یا تاریخ | `getMobileOperator('09121234567')`                |

</div>

<div dir="ltr">

```ts
import * as v from 'valibot';
import { isNationalCode, nationalCode, vNationalCode } from 'valibot-ir';

v.safeParse(vNationalCode(), '1234567891').success; // true
v.safeParse(v.pipe(v.string(), nationalCode()), '1234567891').success; // true
isNationalCode('1234567891'); // true
```

</div>

<div dir="rtl" lang="fa">

### حفظ ورودی و توابع یکسان‌سازی

اعتبارسنجی فقط در هنگام بررسی رقم‌ها را به انگلیسی تبدیل می‌کند تا رقم کنترلی و الگو سنجیده شوند. برای تغییر دادن خروجی از یکی از ابزارهای زیر کمک بگیرید:

| تابع                        | نوع          | تبدیل رقم‌ها | تبدیل «ك» و «ي» عربی | کاربرد                                                                         |
| --------------------------- | ------------ | ------------ | -------------------- | ------------------------------------------------------------------------------ |
| `normalizeDigits()`         | قاعدهٔ زنجیره | بله          | خیر                  | تبدیل رقم‌های فارسی و عربی به انگلیسی درون `v.pipe`                            |
| `persianDigits()`           | قاعدهٔ زنجیره | به فارسی     | خیر                  | تبدیل رقم‌های انگلیسی و عربی به فارسی درون `v.pipe`                            |
| `normalizeText()`           | قاعدهٔ زنجیره | بله          | بله                  | یکسان‌سازی رقم‌ها و کاف و یای عربی درون `v.pipe`                               |
| `normalizePersianText()`    | قاعدهٔ زنجیره | بله          | بله                  | پاک‌سازی کامل (اعراب، کشیده، نیم‌فاصله و فاصله) در زنجیره                      |
| `normalizeInput(schema)`    | پوشش اسکیما  | بله          | بله                  | یکسان‌سازی رشته‌ها پیش از اعتبارسنجی اسکیما                                    |
| `preprocessNumber(schema)`  | منسوخ‌شده    | بله          | بله                  | نام مستعار `normalizeInput` برای سازگاری با نسخه‌های قبل                       |
| `toEnglishDigits(value)`    | تابع مستقل   | بله          | خیر                  | تبدیل رقم‌ها به انگلیسی خارج از Valibot                                        |
| `toPersianDigits(value)`    | تابع مستقل   | به فارسی     | خیر                  | تبدیل رقم‌ها به فارسی خارج از Valibot                                          |
| `verifyAndNormalize(value)` | تابع مستقل   | بله          | بله                  | یکسان‌سازی رقم‌ها و کاف و یا خارج از Valibot                                   |
| `normalizePersian(value)`   | تابع مستقل   | بله          | بله                  | پاک‌سازی کامل متن فارسی (NFC، اعراب، کشیده، نیم‌فاصله و فاصله) خارج از Valibot |

تابع `normalizeInput(schema)` (و نام مستعار `preprocessNumber`) مقادیر غیررشته‌ای را دست‌نخورده عبور می‌دهد و نوع رشته را به عدد تبدیل نمی‌کند.

### ورود ماژولی بر اساس حوزه (Subpath imports)

می‌توانید فقط حوزهٔ موردنیاز را وارد کنید: `valibot-ir/shared`، `valibot-ir/identity`، `valibot-ir/contact`، `valibot-ir/banking`، `valibot-ir/billing`، `valibot-ir/currency`، `valibot-ir/date`، `valibot-ir/vehicle`، `valibot-ir/text` و `valibot-ir/crypto`.

## فهرست اعتبارسنج‌ها

برای باز کردن آزمایشگاه تعاملی و مستندات هر اعتبارسنج روی نام آن بزنید.

### هویت

| اعتبارسنج                                                                             | اسکیما           | قاعده           | تابع مستقل                      | اطلاعات تکمیلی        | نمونه           |
| ------------------------------------------------------------------------------------- | ---------------- | --------------- | ------------------------------- | --------------------- | --------------- |
| [کد ملی](https://nimaebra.github.io/valibot-ir/fa/docs/national-code/)                | `vNationalCode`  | `nationalCode`  | `isNationalCode`, `isMelliCode` | `getNationalCodeInfo` | `'۱۲۳۴۵۶۷۸۹۱'`  |
| [شناسهٔ ملی شخص حقوقی](https://nimaebra.github.io/valibot-ir/fa/docs/legal-entity-id/) | `vLegalEntityId` | `legalEntityId` | `isShenaseMelli`                | —                     | `'10100448712'` |
| [شماره گذرنامه](https://nimaebra.github.io/valibot-ir/fa/docs/passport/)              | `vPassport`      | `passport`      | `isPassport`                    | —                     | `'A12345678'`   |

### تماس و نشانی

| اعتبارسنج                                                                      | اسکیما          | قاعده          | تابع مستقل        | اطلاعات تکمیلی      | نمونه                        |
| ------------------------------------------------------------------------------ | --------------- | -------------- | ----------------- | ------------------- | ---------------------------- |
| [شماره موبایل](https://nimaebra.github.io/valibot-ir/fa/docs/mobile/)          | `vMobile`       | `mobile`       | `isIranianMobile` | `getMobileOperator` | `'۰۹۱۲۱۲۳۴۵۶۷'`              |
| [تلفن ثابت](https://nimaebra.github.io/valibot-ir/fa/docs/landline/)           | `vLandline`     | `landline`     | `isLandline`      | `getLandlineInfo`   | `'02112345678'`              |
| [کد پستی](https://nimaebra.github.io/valibot-ir/fa/docs/postal-code/)          | `vPostalCode`   | `postalCode`   | `isPostalCode`    | `getPostalCodeInfo` | `'1111112345'`               |
| [کد رهگیری پستی](https://nimaebra.github.io/valibot-ir/fa/docs/tracking-code/) | `vTrackingCode` | `trackingCode` | `isTrackingCode`  | —                   | `'123456789012345678901234'` |

### بانک

| اعتبارسنج                                                                | اسکیما        | قاعده        | تابع مستقل         | اطلاعات تکمیلی                                        | نمونه                          |
| ------------------------------------------------------------------------ | ------------- | ------------ | ------------------ | ----------------------------------------------------- | ------------------------------ |
| [شماره کارت](https://nimaebra.github.io/valibot-ir/fa/docs/card-number/) | `vCardNumber` | `cardNumber` | `isCardNumber`     | `getBankInfo`, `formatCardNumber`, `maskCardNumber`   | `'6274-1219-4006-7465'`        |
| [شماره شبا](https://nimaebra.github.io/valibot-ir/fa/docs/sheba/)        | `vSheba`      | `sheba`      | `isSheba`          | `getBankFromSheba`, `formatSheba`, `getFinancialInfo` | `'IR380570036181016016016101'` |
| [کارت یا شبا](https://nimaebra.github.io/valibot-ir/fa/docs/financial/)  | `vFinancial`  | `financial`  | `isFinancialValue` | `getFinancialInfo`                                    | `'6274121940067465'`           |
| [شناسه صیاد چک](https://nimaebra.github.io/valibot-ir/fa/docs/sayad-id/) | `vSayadId`    | `sayadId`    | `isSayadId`        | —                                                     | `'1234567890123456'`           |

### قبض و پرداخت

| اعتبارسنج                                                                         | اسکیما         | قاعده       | تابع مستقل                            | اطلاعات تکمیلی                   | نمونه                                                 |
| --------------------------------------------------------------------------------- | -------------- | ----------- | ------------------------------------- | -------------------------------- | ----------------------------------------------------- |
| [شناسه قبض](https://nimaebra.github.io/valibot-ir/fa/docs/bill-id/)               | `vBillId`      | `billId`    | `isBillIdValid`                       | `getBillInfo`                    | `'7069335002224'`                                     |
| [شناسه پرداخت](https://nimaebra.github.io/valibot-ir/fa/docs/payment-id/)         | `vPaymentId`   | `paymentId` | `isPaymentId`                         | `getBillInfo`                    | `'139540469'`                                         |
| [تطبیق قبض و پرداخت](https://nimaebra.github.io/valibot-ir/fa/docs/bill-payment/) | `vBillPayment` | —           | `isPaymentIdValid(paymentId, billId)` | `getBillInfo(billId, paymentId)` | `{ billId: '7069335002224', paymentId: '139540469' }` |

### مبلغ

| اعتبارسنج                                                                          | اسکیما          | قاعده          | تابع مستقل | توابع کمکی                                                          | نمونه               |
| ---------------------------------------------------------------------------------- | --------------- | -------------- | ---------- | ------------------------------------------------------------------- | ------------------- |
| [تومان](https://nimaebra.github.io/valibot-ir/fa/docs/toman/)                      | `vToman`        | `toman`        | —          | `transformToCurrency`, `numberToText`, `tomanToRial`, `rialToToman` | `'۲٬۵۰۰'`           |
| [ریال](https://nimaebra.github.io/valibot-ir/fa/docs/rial/)                        | `vRial`         | `rial`         | —          | `transformToCurrency`, `formatCurrency`                             | `'دو هزار و پانصد'` |
| [مبلغ به عدد و حروف](https://nimaebra.github.io/valibot-ir/fa/docs/currency-rich/) | `vCurrencyRich` | `currencyRich` | —          | `formatCurrency`, `numberToText`                                    | `'۲٫۵ میلیون'`      |

### تاریخ، خودرو و متن فارسی

| اعتبارسنج                                                                          | اسکیما             | قاعده             | تابع مستقل                         | اطلاعات تکمیلی                                                                   | نمونه          |
| ---------------------------------------------------------------------------------- | ------------------ | ----------------- | ---------------------------------- | -------------------------------------------------------------------------------- | -------------- |
| [تاریخ شمسی](https://nimaebra.github.io/valibot-ir/fa/docs/jalali-date/)           | `vJalaliDate`      | `jalaliDate`      | `isJalaliDate`, `isJalaliLeapYear` | `getJalaliDateInfo`, `jalaliToGregorian`, `gregorianToJalali`, `toGregorianDate` | `'۱۴۰۳/۱۲/۳۰'` |
| [پلاک خودرو](https://nimaebra.github.io/valibot-ir/fa/docs/plate-number/)          | `vPlateNumber`     | `plateNumber`     | `isPlateNumber`                    | `getPlateInfo`                                                                   | `'12ب345-11'`  |
| [پلاک موتورسیکلت](https://nimaebra.github.io/valibot-ir/fa/docs/motorcycle-plate/) | `vMotorcyclePlate` | `motorcyclePlate` | `isMotorcyclePlate`                | `getMotorcyclePlateInfo`                                                         | `'123-45678'`  |
| [متن فارسی](https://nimaebra.github.io/valibot-ir/fa/docs/persian-text/)           | `vPersianText`     | `persianText`     | `isPersianText`                    | `normalizeText`, `verifyAndNormalize`                                            | `'محمد‌رضا'`   |

### کیف پول رمزارز

| اعتبارسنج                                                                      | اسکیما           | قاعده           | تابع مستقل                        | اطلاعات تکمیلی  | نمونه                                  |
| ------------------------------------------------------------------------------ | ---------------- | --------------- | --------------------------------- | --------------- | -------------------------------------- |
| [نشانی کیف پول](https://nimaebra.github.io/valibot-ir/fa/docs/crypto-address/) | `vCryptoAddress` | `cryptoAddress` | `isCryptoAddress(value, ticker?)` | `getCryptoInfo` | `'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'` |

## نمونه‌های کاربردی

### ۱. فرم ثبت‌نام با یکسان‌سازی انتخابی

شناسه‌ها را به‌صورت رشته نگه دارید تا صفرهای ابتدای آن‌ها حفظ شوند و فقط فیلدهای دلخواه را تبدیل کنید.

</div>

<div dir="ltr">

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

</div>

<div dir="rtl" lang="fa">

### ۲. شناسایی بانک و تطبیق شناسهٔ پرداخت

تابع `vPaymentId()` فقط قالب ۶ تا ۱۳ رقمی را بررسی می‌کند. برای بررسی رقم کنترلی در برابر شناسهٔ قبض از `vBillPayment()` استفاده کنید؛ در صورت ناسازگاری، خطا روی فیلد `paymentId` ثبت می‌شود. در تابع بولی `isPaymentIdValid(paymentId, billId)` ابتدا شناسهٔ پرداخت و در `getBillInfo(billId, paymentId)` ابتدا شناسهٔ قبض قرار می‌گیرد.

</div>

<div dir="ltr">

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

</div>

<div dir="rtl" lang="fa">

### ۳. خواندن مبلغ فارسی به عدد و حروف

دو اسکیمای `vToman()` و `vRial()` عدد، رشتهٔ دارای جداکننده یا مبلغ به حروف را بدون تبدیل واحد می‌خوانند و حداقل پیش‌فرض آن‌ها صفر است. برای دریافت خروجی `{ value, formatted, text }` از `vCurrencyRich()` استفاده کنید.

</div>

<div dir="ltr">

```ts
import * as v from 'valibot';
import { numberToText, vCurrencyRich, vToman } from 'valibot-ir';

v.parse(vToman({ min: 1, max: 5000 }), '۲٬۵۰۰'); // 2500
v.parse(vCurrencyRich(), 'دو هزار و پانصد');
// { value: 2500, formatted: '2,500', text: 'دو هزار و پانصد' }
numberToText(2500); // 'دو هزار و پانصد'
```

</div>

<div dir="rtl" lang="fa">

تابع `transformToCurrency` مقیاس‌هایی مانند «همت» و «تریلیون» را می‌شناسد و عدد یا `null` برمی‌گرداند. برای جداسازی سه‌رقمی از `formatCurrency` و برای نوشتن مبلغ به حروف از `numberToText` استفاده کنید.

### ۴. اعتبارسنجی متن فارسی با رقم یا نشانه‌گذاری

مقایسه با فرم استاندارد یونیکد NFC انجام می‌شود؛ بنابراین در نام «آرش» فرقی ندارد حرف اول یک نویسه باشد یا ترکیب الف و مد. فاصله، نیم‌فاصله بین دو حرف و «ك» و «ي» عربی پذیرفته می‌شوند، اما حروف لاتین، اعراب، تب و خط جدید رد می‌شوند.

</div>

<div dir="ltr">

```ts
import * as v from 'valibot';
import { isPersianText, persianText, vPersianText } from 'valibot-ir';

isPersianText('محمد‌رضا'); // true
isPersianText('پلاک ۱۲'); // false

v.parse(vPersianText({ allowDigits: true }), 'پلاک ۱۲'); // 'پلاک ۱۲'
v.parse(v.pipe(v.string(), persianText({ allowPunctuation: true })), 'سلام، خوبی؟'); // 'سلام، خوبی؟'
v.parse(vPersianText({ allowDigits: true, allowPunctuation: true }), 'پلاک ۱۲، واحد ۳');
```

</div>

<div dir="rtl" lang="fa">

## تنظیمات و پیام‌های خطا

| گزینه                | اعتبارسنج‌های مربوط                                 | مقدار پیش‌فرض                                           | رفتار                                                                             |
| -------------------- | --------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `locale`             | همه                                                 | `'fa'`                                                  | پیام خطای فارسی (`'fa'`) یا انگلیسی (`'en'`)                                      |
| `message`            | همه                                                 | `undefined`                                             | متن یا تابع خطای دلخواه که جایگزین پیام پیش‌فرض می‌شود                            |
| `strictZero`         | `vMobile`, `mobile`                                 | `'optional'`                                            | پذیرش `0`، `+98`، `0098` یا بدون پیش‌شماره؛ `true` صفر اول اجباری؛ `false` ده رقم |
| `allowSeparators`    | `vMobile`, `vLandline`, `vSayadId`, `vTrackingCode` | `false`                                                 | نادیده گرفتن فاصله و خط تیره هنگام بررسی                                          |
| `strict`             | `vPostalCode`, `postalCode`                         | `false`                                                 | اعمال قواعد دقیق‌تر شرکت پست برای کد پستی                                         |
| `allowHyphen`        | `vPostalCode`, `postalCode`                         | `false`                                                 | پذیرش خط تیره بین دو بخش ۵رقمی (`12345-67890`)                                    |
| `allowInternational` | `vLandline`, `landline`                             | `false`                                                 | پذیرش پیش‌شماره‌های `+98` و `0098` در تلفن ثابت                                   |
| `ticker`             | `vCryptoAddress`, `cryptoAddress`                   | `undefined`                                             | محدود کردن شبکه به `'BTC'`، `'ETH'` یا `'TRX'`                                    |
| `min`, `max`         | `vToman`, `vRial`, `vCurrencyRich`, `vJalaliDate`   | `0` یا `-MAX_SAFE_INTEGER` (مبلغ) / `undefined` (تاریخ) | بازهٔ بسته برای مبالغ یا تاریخ‌های شمسی                                            |
| `allowDigits`        | `vPersianText`, `persianText`                       | `false`                                                 | پذیرش رقم‌های فارسی، عربی و انگلیسی                                               |
| `allowPunctuation`   | `vPersianText`, `persianText`                       | `false`                                                 | پذیرش نشانه‌های `،؛؟«»….,;:!?()-`                                                 |

در زنجیرهٔ `v.pipe(v.string(), action())`، پیام خطای نوع داده را روی `v.string()` ابتدای زنجیره تنظیم کنید.

## نکته‌ها و محدودیت‌ها

- **استفاده از رشته برای شناسه‌ها**: ارسال عدد باعث حذف صفرهای ابتدای کد ملی، موبایل، کد پستی و تلفن ثابت می‌شود.
- **اعتبارسنجی پیش از جست‌وجوی اطلاعات تکمیلی**: جدول پیش‌شماره‌ها ممکن است ناقص یا قدیمی باشد و نتیجهٔ جست‌وجو گاهی `null` یا همراه با `isValid: false` است.
- **عدم تأیید مالکیت یا وجود واقعی**: درستی قالب و رقم کنترلی به‌تنهایی نشان‌دهندهٔ فعال بودن سیم‌کارت، وجود حساب، ثبت شرکت، موجودی کیف پول یا امکان تحویل مرسوله نیست.
- **بدون درخواست شبکه**: این کتابخانه هیچ نشانی لوگویی را دانلود نمی‌کند و به سرویس بیرونی متصل نمی‌شود.
- **تاریخ شمسی و سال کبیسه**: سال باید چهاررقمی (`0001` تا `3177`) باشد و جداکننده‌های `/`، `.` یا `-` یکسان باشند. تشخیص سال کبیسه و تبدیل به میلادی با الگوریتم دقیق بورکوفسکی انجام می‌شود و `gregorianToJalali` برای تاریخ‌های خارج از بازهٔ شمسی `0001` تا `3177` مقدار `null` برمی‌گرداند.
- **اعتبارسنج‌های صرفاً قالبی**: `vPassport`، `vPaymentId`، `vSayadId` و `vTrackingCode` فقط قالب را بررسی می‌کنند چون الگوریتم رقم کنترلی عمومی ندارند.
- **محدودهٔ اعداد مبلغ**: قدر مطلق مبالغ نباید از `Number.MAX_SAFE_INTEGER` بیشتر شود و دقت اعشار تابع دقت اعداد جاوااسکریپت است.
- **یکسان‌سازی نشانی کیف پول**: پیش از ارسال نشانی رمزارز به سرویس‌های دیگر، آن را به حروف و رقم‌های ASCII تبدیل کنید.

## دربارهٔ پروژه

[مستندات آنلاین](https://nimaebra.github.io/valibot-ir/fa/) · [آزمایشگاه](https://nimaebra.github.io/valibot-ir/fa/playground/) · [فرم‌ساز](https://nimaebra.github.io/valibot-ir/fa/playground/form/) · [مهاجرت از Zod IR](MIGRATION.md) · [راهنمای مشارکت](CONTRIBUTING.md) · [انتشار نسخه](RELEASING.md) · [مجوز MIT](LICENSE)

این کتابخانه بر پایهٔ [Zod IR](https://github.com/Reza-kh80/zod-ir) اثر رضا خردمندی ساخته شده است. در پروژهٔ اصلی از [زگوند](https://github.com/zegond) به‌عنوان منبع لوگوهای بانک‌ها و اپراتورها نام برده شده است. حقوق هر لوگو متعلق به صاحب آن است.

</div>
