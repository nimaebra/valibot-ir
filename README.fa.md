# valibot-ir

[![نسخهٔ npm](https://img.shields.io/npm/v/valibot-ir.svg)](https://www.npmjs.com/package/valibot-ir)
[![CI](https://github.com/nimaebra/valibot-ir/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nimaebra/valibot-ir/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[English](README.md) · **فارسی**

<div dir="rtl" lang="fa">

با [Valibot](https://valibot.dev) کد ملی، شماره تلفن، اطلاعات بانکی و تاریخ شمسی را در همان برنامه بررسی کنید. داده‌ها برای اعتبارسنجی به سرور دیگری فرستاده نمی‌شوند. می‌توانید ورودی را همان‌طور که هست نگه دارید یا رقم‌های فارسی و عربی را به انگلیسی تبدیل کنید.

## نصب

برای نصب `valibot-ir` به همراه نسخهٔ سازگار Valibot، یکی از دستورهای زیر را در پوشهٔ پروژه اجرا کنید. این بسته با نسخه‌های ۱٫۲٫۰ به بعد از شاخهٔ ۱ سازگار است.

<div dir="ltr">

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

</div>

<details>
<summary>ساخت و آزمایش بسته از روی کد منبع</summary>

برای ساخت بسته به Node.js ۲۴ و pnpm ۱۱٫۲۹٫۱ نیاز دارید. دستورهای زیر را از پوشهٔ اصلی مخزن اجرا کنید تا بسته همراه با نسخهٔ سازگار Valibot در یک پروژهٔ موقت نصب شود.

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

## اعتبارسنجی فرم ثبت‌نام

کد زیر را در فایل `form.mts` در پوشهٔ پروژه ذخیره کنید و با Node.js ۲۴ دستور `node form.mts` را اجرا کنید. شناسه‌ها و شماره‌ها را به‌صورت رشته وارد کنید تا صفرهای ابتدای آن‌ها حفظ شوند.

<div dir="ltr">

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

</div>

فقط رقم‌های شماره موبایل تغییر می‌کنند. کد ملی با همان رقم‌های فارسی برمی‌گردد. برای تبدیل رقم‌ها خارج از زنجیرهٔ اعتبارسنجی از `toEnglishDigits(value)` استفاده کنید. برای تبدیل «ك» و «ي» عربی به «ک» و «ی» فارسی هم می‌توانید از `normalizeText()` در زنجیره یا `verifyAndNormalize(value)` به‌تنهایی استفاده کنید. هر دو تابع رقم‌ها را هم تبدیل می‌کنند.

## انتخاب اعتبارسنج

برای هر فیلد می‌توانید از یک **اسکیما** استفاده کنید، یک **قاعده** به زنجیرهٔ اعتبارسنجی اضافه کنید یا با یک **تابع مستقل** فقط معتبر بودن ورودی را بسنجید.

<div dir="ltr">

```ts
import * as v from 'valibot';
import { vNationalCode, nationalCode, isNationalCode } from 'valibot-ir';

v.safeParse(vNationalCode(), '1234567891').success; // true
v.safeParse(v.pipe(v.string(), nationalCode()), '1234567891').success; // true
isNationalCode('1234567891'); // true
```

</div>

### هویت، خودرو و تاریخ

| اسکیما           | قاعده           | تابع مستقل                      | اطلاعات تکمیلی      |
| ---------------- | --------------- | ------------------------------- | ------------------- |
| `vNationalCode`  | `nationalCode`  | `isNationalCode`, `isMelliCode` | —                   |
| `vLegalEntityId` | `legalEntityId` | `isShenaseMelli`                | —                   |
| `vPassport`      | `passport`      | `isPassport`                    | —                   |
| `vPlateNumber`   | `plateNumber`   | `isPlateNumber`                 | `getPlateInfo`      |
| `vJalaliDate`    | `jalaliDate`    | `isJalaliDate`                  | `getJalaliDateInfo` |

### تلفن و کد پستی

| اسکیما        | قاعده        | تابع مستقل        | اطلاعات تکمیلی      |
| ------------- | ------------ | ----------------- | ------------------- |
| `vMobile`     | `mobile`     | `isIranianMobile` | `getMobileOperator` |
| `vLandline`   | `landline`   | `isLandline`      | `getLandlineInfo`   |
| `vPostalCode` | `postalCode` | `isPostalCode`    | `getPostalCodeInfo` |

### بانک، قبض و کیف پول

| اسکیما           | قاعده           | تابع مستقل                          | اطلاعات تکمیلی     |
| ---------------- | --------------- | ----------------------------------- | ------------------ |
| `vCardNumber`    | `cardNumber`    | `isCardNumber`                      | `getBankInfo`      |
| `vSheba`         | `sheba`         | `isSheba`                           | `getFinancialInfo` |
| `vFinancial`     | `financial`     | `isFinancialValue`                  | `getFinancialInfo` |
| `vBillId`        | `billId`        | `isBillIdValid`                     | `getBillInfo`      |
| `vPaymentId`     | `paymentId`     | `isPaymentId`                       | `getBillInfo`      |
| `vCryptoAddress` | `cryptoAddress` | `isCryptoAddress(address, ticker?)` | `getCryptoInfo`    |

اگر کاربر می‌تواند در یک فیلد شماره کارت یا شماره شبا وارد کند، از `vFinancial()` استفاده کنید.

### متن فارسی

این قابلیت از نسخهٔ ۰٫۲٫۰ در دسترس است. اعتبارسنج فقط برای مقایسه از فرم NFC یونیکد استفاده می‌کند. برای مثال، در نام «آرش» فرقی نمی‌کند «آ» یک نویسه باشد یا از ترکیب «ا» و علامت مد ساخته شده باشد.

برای بررسی نام یا عنوان از `vPersianText()` استفاده کنید. متن باید دست‌کم یک حرف فارسی داشته باشد. فاصلهٔ معمولی، نیم‌فاصله بین دو حرف و «ك» و «ي» عربی هم پذیرفته می‌شوند. متن ورودی بدون تغییر برمی‌گردد. برای تبدیل رقم‌ها و یکسان‌سازی کاف و یای عربی و فارسی، `normalizeText()` را به زنجیره اضافه کنید.

<div dir="ltr">

```ts
import * as v from 'valibot';
import { isPersianText, persianText, vPersianText } from 'valibot-ir';

isPersianText('محمد‌رضا'); // true
isPersianText('پلاک ۱۲'); // false
v.parse(vPersianText({ allowDigits: true }), 'پلاک ۱۲'); // 'پلاک ۱۲'

const greeting = v.pipe(v.string(), persianText({ allowPunctuation: true }));
v.parse(greeting, 'سلام، خوبی؟'); // 'سلام، خوبی؟'
```

</div>

هر دو گزینه به‌طور پیش‌فرض غیرفعال‌اند. برای ورودی‌هایی مثل «پلاک ۱۲، واحد ۳» هر دو را فعال کنید.

- با گزینهٔ `allowDigits` می‌توانید رقم‌های فارسی، عربی و انگلیسی را وارد کنید.
- با گزینهٔ `allowPunctuation` این نشانه‌ها هم پذیرفته می‌شوند: `،؛؟«»….,;:!?()-`.

حتی با فعال کردن هر دو گزینه، حروف لاتین، اعراب، نویسهٔ تب و خط جدید پذیرفته نمی‌شوند. این قاعده فقط نویسه‌های متن را بررسی می‌کند.

### تنظیمات و پیام‌های خطا

- **پیام خطا** به‌طور پیش‌فرض فارسی است. برای پیام انگلیسی از `{ locale: 'en' }` و برای متن دلخواه از `{ message: 'شماره را بررسی کنید' }` استفاده کنید. در زنجیره، پیام خطای نوع داده را روی `v.string()` ابتدای زنجیره تنظیم کنید.
- **شماره موبایل** در حالت پیش‌فرض با سه قالب `09121234567`، `9121234567` و `+989121234567` پذیرفته می‌شود. با `strictZero: true` صفر اول الزامی است و با `strictZero: false` فقط شمارهٔ ده‌رقمی بدون صفر پذیرفته می‌شود.
- **تاریخ شمسی** باید سال چهاررقمی داشته باشد. برای جداسازی سال، ماه و روز از `/`، `.` یا `-` استفاده کنید. محاسبهٔ سال کبیسه بر پایهٔ چرخهٔ تقریبی ۳۳ساله است.
- **نشانی کیف پول** برای شبکهٔ اصلی بیت‌کوین، اتریوم و ترون بررسی می‌شود. برای محدود کردن بررسی به بیت‌کوین از `cryptoAddress({ ticker: 'BTC' })` استفاده کنید. برای دو شبکهٔ دیگر مقدار `'ETH'` یا `'TRX'` را بگذارید. در مراحل بعدی از نشانی با نویسه‌های استاندارد ASCII استفاده کنید.

## شناسایی بانک و بررسی شناسهٔ پرداخت

برای شناسهٔ پرداخت به‌تنهایی فقط قالب ۶ تا ۱۳ رقمی بررسی می‌شود. برای بررسی رقم کنترلی با شناسهٔ قبض از `vBillPayment()` استفاده کنید. اگر دو شناسه با هم سازگار نباشند، خطا روی `paymentId` ثبت می‌شود. تابع `isPaymentIdValid(paymentId, billId)` نتیجه را به‌صورت بولی برمی‌گرداند. در فراخوانی `getBillInfo` ابتدا شناسهٔ قبض را بنویسید.

<div dir="ltr">

```ts
import * as v from 'valibot';
import { getBankInfo, getFinancialInfo, getBillInfo, vBillPayment } from 'valibot-ir';

getBankInfo('603799')?.name; // 'Melli'
getFinancialInfo('IR380570036181016016016101')?.bank?.name; // 'Pasargad'

const bill = v.parse(vBillPayment(), { billId: '7069335002224', paymentId: '139540469' });
getBillInfo(bill.billId, bill.paymentId)?.amount; // 1395000
```

</div>

جدول پیش‌شماره‌ها ممکن است ناقص یا قدیمی باشد. گاهی نتیجهٔ جست‌وجو `null` است، دسته‌بندی نامشخص است یا `isValid: false` برمی‌گردد. پیش از استفاده از اطلاعات تکمیلی، کل ورودی را بررسی کنید. از روی پیش‌شماره نمی‌توان مالکیت، وجود حساب، فعال بودن خط یا امکان تحویل مرسوله را تأیید کرد. کتابخانه فقط نشانی لوگوها را برمی‌گرداند و آن‌ها را دانلود نمی‌کند.

## خواندن مبلغ به عدد و حروف

<div dir="ltr">

```ts
import * as v from 'valibot';
import { vCurrencyRich, vToman, numberToText } from 'valibot-ir';

v.parse(vToman({ min: 1, max: 5000 }), '۲٬۵۰۰'); // 2500
v.parse(vCurrencyRich(), 'دو هزار و پانصد');
// { value: 2500, formatted: '2,500', text: 'دو هزار و پانصد' }
numberToText(2500); // 'دو هزار و پانصد'
```

</div>

- برای خواندن مبلغ از رشته یا عدد، از `vToman()` یا `vRial()` استفاده کنید. هر دو حداقل مبلغ را به‌طور پیش‌فرض صفر در نظر می‌گیرند و ریال و تومان را به هم تبدیل نمی‌کنند. برای دریافت عدد، رشتهٔ قالب‌بندی‌شده و مبلغ به حروف از `vCurrencyRich()` استفاده کنید. این تابع در حالت پیش‌فرض مبالغ منفی را هم می‌پذیرد.
- در زنجیره از `toman()`، `rial()` و `currencyRich()` استفاده کنید. خود حداقل و حداکثر هم پذیرفته می‌شوند. قدر مطلق مبلغ نباید از `Number.MAX_SAFE_INTEGER` بیشتر شود. دقت اعشار به دقت اعداد جاوااسکریپت بستگی دارد.
- تابع `transformToCurrency` مقیاس‌هایی مانند همت و تریلیون را می‌شناسد و عدد یا `null` برمی‌گرداند. برای جداسازی سه‌رقمی با ویرگول از `formatCurrency` و برای نوشتن مبلغ معتبر به حروف از `numberToText` استفاده کنید.

## دربارهٔ پروژه

[مهاجرت از Zod IR](MIGRATION.md) · [راهنمای مشارکت](https://github.com/nimaebra/valibot-ir/blob/main/CONTRIBUTING.md) · [مجوز MIT](LICENSE)

این کتابخانه بر پایهٔ [Zod IR](https://github.com/Reza-kh80/zod-ir) اثر رضا خردمندی ساخته شده است. در پروژهٔ اصلی از [زگوند](https://github.com/zegond) به‌عنوان منبع لوگوهای بانک‌ها و اپراتورها نام برده شده است. حقوق هر لوگو متعلق به صاحب آن است.

</div>
