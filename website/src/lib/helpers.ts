import type { Language, Translation } from './catalog.ts';

const notes: Record<string, Translation> = {
  getBankInfo: [
    'Looks up the bank by the first six digits, even for an incomplete card number.',
    'بانک را از روی شش رقم اول پیدا می‌کند، حتی اگر شماره کارت کامل نباشد.',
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
    'Looks up the province and city for a recognized plate.',
    'برای پلاک شناخته‌شده، استان و شهر را برمی‌گرداند.',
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
  transformToCurrency: [
    'Parses an amount into a number or returns null.',
    'مبلغ را به عدد تبدیل می‌کند و در صورت خطا null برمی‌گرداند.',
  ],
  numberToText: ['Spells out the amount in Persian.', 'مبلغ را به حروف فارسی می‌نویسد.'],
  formatCurrency: ['Groups digits with commas.', 'رقم‌ها را با ویرگول سه‌تا سه‌تا جدا می‌کند.'],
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
  if (name === 'normalizeText') args = '';
  const fa = lang === 'fa';
  const note = name.startsWith('is')
    ? fa
      ? 'نتیجه را به‌صورت بولی برمی‌گرداند.'
      : 'Returns true or false.'
    : notes[name]?.[fa ? 1 : 0];
  if (!note) throw new Error('Missing helper description for ' + name);
  return { name, signature: `${name}(${args})`, note };
}
