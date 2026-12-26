import type { Language, Translation } from './catalog.ts';

const notes: Record<string, Translation> = {
  getNationalCodeInfo: [
    'Looks up the issuing province and city from the first 3 digits of a 10-digit national code.',
    'استان و شهر محل صدور را از روی سه رقم اول کد ملی ده‌رقمی برمی‌گرداند.',
  ],
  getBankInfo: [
    'Looks up the bank by the first six digits, even for an incomplete card number.',
    'بانک را از روی شش رقم اول پیدا می‌کند، حتی اگر شماره کارت کامل نباشد.',
  ],
  getBankFromSheba: [
    'Looks up the bank directly from a full or partial Iranian Sheba (IBAN).',
    'بانک را مستقیماً از روی شبای کامل یا ناقص ایرانی پیدا می‌کند.',
  ],
  formatCardNumber: [
    'Formats a card number into 4-digit groups with an optional separator.',
    'شماره کارت را در گروه‌های ۴رقمی با جداکنندهٔ دلخواه قالب‌بندی می‌کند.',
  ],
  maskCardNumber: [
    'Masks middle digits of a card number for safe display.',
    'ارقام میانی شماره کارت را برای نمایش امن پنهان می‌کند.',
  ],
  formatSheba: [
    'Formats an Iranian Sheba (IBAN) into 4-character uppercase groups.',
    'شماره شبا را در گروه‌های ۴نویسه‌ای با حروف بزرگ قالب‌بندی می‌کند.',
  ],
  getFinancialInfo: [
    'Returns the detected type, validity and bank details when known.',
    'نوع ورودی، وضعیت اعتبار و در صورت شناسایی، اطلاعات بانک را برمی‌گرداند.',
  ],
  getMobileOperator: [
    'Looks up the operator by prefix. This cannot confirm the current carrier.',
    'اپراتور را از روی پیش‌شماره پیدا می‌کند. اپراتور فعلی ممکن است متفاوت باشد.',
  ],
  getLandlineInfo: [
    'Looks up the city and province by area code.',
    'شهر و استان را از روی پیش‌شماره پیدا می‌کند.',
  ],
  getPostalCodeInfo: [
    'Matches a postal prefix to a city and province.',
    'شهر و استان را از روی ابتدای کد پستی پیدا می‌کند.',
  ],
  getPlateInfo: [
    'Looks up the province and city for a recognized car plate.',
    'برای پلاک شناخته‌شدهٔ خودرو، استان و شهر را برمی‌گرداند.',
  ],
  getMotorcyclePlateInfo: [
    'Looks up the province, city, and formatted form for a recognized motorcycle plate.',
    'برای پلاک شناخته‌شدهٔ موتورسیکلت، استان، شهر و قالب استاندارد را برمی‌گرداند.',
  ],
  getBillInfo: [
    'Returns the bill type and validity. Include the matching payment ID to extract the amount.',
    'نوع و اعتبار قبض را برمی‌گرداند. برای دریافت مبلغ، شناسه پرداخت مربوط به قبض را هم بدهید.',
  ],
  getCryptoInfo: [
    'Reports the detected network, ticker and validity.',
    'شبکه، نماد ارز و وضعیت اعتبار نشانی را برمی‌گرداند.',
  ],
  getJalaliDateInfo: [
    'Returns the date parts, leap-year flag and validity. Check isValid even when the result is not null.',
    'اجزای تاریخ، کبیسه بودن سال و وضعیت اعتبار را برمی‌گرداند. حتی اگر خروجی تهی نبود، مقدار isValid را بررسی کنید.',
  ],
  jalaliToGregorian: [
    'Converts a Jalali date string or (year, month, day) triple to a Gregorian date.',
    'تاریخ شمسی (رشته یا سه عدد سال، ماه، روز) را به تاریخ میلادی تبدیل می‌کند.',
  ],
  gregorianToJalali: [
    'Converts a UTC Date or Gregorian (year, month, day) triple to a Jalali date.',
    'یک شیء Date (بر پایهٔ UTC) یا سه عدد تاریخ میلادی را به تاریخ شمسی تبدیل می‌کند.',
  ],
  toGregorianDate: [
    'Valibot pipeline transform converting a valid Jalali date string into a UTC Date.',
    'تبدیل زنجیره‌ای Valibot برای تبدیل رشتهٔ تاریخ شمسی معتبر به شیء Date در منطقهٔ UTC.',
  ],
  transformToCurrency: [
    'Parses an amount into a number or returns null.',
    'مبلغ را به عدد تبدیل می‌کند و در صورت خطا null برمی‌گرداند.',
  ],
  tomanToRial: [
    'Multiplies a parsed Toman amount by 10 within safe integer bounds.',
    'مبلغ تومان را به ریال (ضرب در ۱۰) در محدودهٔ اعداد امن تبدیل می‌کند.',
  ],
  rialToToman: [
    'Divides a parsed Rial amount by 10.',
    'مبلغ ریال را به تومان (تقسیم بر ۱۰) تبدیل می‌کند.',
  ],
  numberToText: ['Spells out the amount in Persian.', 'مبلغ را به حروف فارسی می‌نویسد.'],
  formatCurrency: [
    'Groups digits with commas and optionally formats in Persian with a unit label.',
    'رقم‌ها را با جداکنندهٔ هزارگان قالب‌بندی می‌کند و در صورت نیاز با رقم فارسی و واحد نمایش می‌دهد.',
  ],
  normalizeText: [
    'Converts digits, kaf and yeh in a Valibot pipeline.',
    'رقم‌ها و کاف و یا را در زنجیرهٔ اعتبارسنجی یکسان می‌کند.',
  ],
  verifyAndNormalize: [
    'Converts digits, kaf and yeh directly.',
    'رقم‌ها و کاف و یا را خارج از زنجیره یکسان می‌کند.',
  ],
};

export interface HelperDoc {
  name: string;
  signature: string;
  note: string;
}

export function describeHelperData(name: string, paired: boolean, lang: Language): HelperDoc {
  let args = 'value';
  if (name === 'isPaymentIdValid') args = 'paymentId, billId';
  if (name === 'getBillInfo') args = paired ? 'billId, paymentId' : 'billId';
  if (name === 'isCryptoAddress') args = 'value, ticker?';
  if (name === 'formatCardNumber') args = 'card, separator?';
  if (name === 'maskCardNumber') args = 'card, options?';
  if (name === 'formatSheba') args = 'sheba, options?';
  if (name === 'formatCurrency') args = 'amount, options?';
  if (name === 'isJalaliDate') args = 'value, options?';
  if (name === 'isJalaliLeapYear') args = 'year';
  if (name === 'jalaliToGregorian') args = 'date | year, month, day';
  if (name === 'gregorianToJalali') args = 'date | year, month, day';
  if (name === 'toGregorianDate') args = 'options?';
  if (name === 'normalizeText') args = '';
  const fa = lang === 'fa';
  const note =
    name === 'isJalaliLeapYear'
      ? fa
        ? 'با الگوریتم دقیق بورکوفسکی کبیسه بودن سال شمسی را بررسی می‌کند.'
        : "Checks whether a Jalali year is leap using Borkowski's exact algorithm."
      : name.startsWith('is')
        ? fa
          ? 'نتیجه را به‌صورت بولی برمی‌گرداند.'
          : 'Returns true or false.'
        : notes[name]?.[fa ? 1 : 0];
  if (!note) throw new Error('Missing helper description for ' + name);
  return { name, signature: `${name}(${args})`, note };
}
