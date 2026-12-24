export type Language = 'en' | 'fa';
export type Translation = [string, string];

export const groups = {
  identity: ['Identity', 'هویت'],
  contact: ['Contact and address', 'تماس و نشانی'],
  banking: ['Banking', 'بانک'],
  billing: ['Bills and payments', 'قبض و پرداخت'],
  amounts: ['Amounts', 'مبلغ'],
  other: ['Dates, vehicles and text', 'تاریخ، خودرو و متن'],
  wallet: ['Wallets', 'کیف پول'],
} satisfies Record<string, Translation>;

export type GroupId = keyof typeof groups;

export interface Rule {
  group: GroupId;
  schema: string;
  title: Translation;
  description: Translation;
  valid: string;
  invalid: string;
  helpers: string[];
}

export const rules: Rule[] = [
  {
    group: 'identity',
    schema: 'vNationalCode',
    title: ['National code', 'کد ملی'],
    description: [
      'Check a ten-digit personal ID and its check digit. Repeated digits fail. Keep the ID as a string to preserve leading zeros.',
      'کد ملی اشخاص حقیقی باید ده رقم داشته باشد و رقم کنترلی آن درست باشد. اگر همهٔ رقم‌ها یکسان باشند، کد پذیرفته نمی‌شود. برای حفظ صفرهای اول از رشته استفاده کنید.',
    ],
    valid: '۱۲۳۴۵۶۷۸۹۱',
    invalid: '۱۲۳۴۵۶۷۸۹۲',
    helpers: ['isNationalCode', 'isMelliCode'],
  },
  {
    group: 'identity',
    schema: 'vLegalEntityId',
    title: ['Legal entity ID', 'شناسهٔ ملی شخص حقوقی'],
    description: [
      'Check the eleven-digit ID of a company or organization. The final digit must match the preceding ten. This does not confirm registration.',
      'شناسهٔ ملی شرکت یا سازمان یازده رقم دارد. رقم آخر باید با ده رقم قبلی سازگار باشد. این بررسی ثبت شرکت را تأیید نمی‌کند.',
    ],
    valid: '10100448712',
    invalid: '10100448713',
    helpers: ['isShenaseMelli'],
  },
  {
    group: 'identity',
    schema: 'vPassport',
    title: ['Passport number', 'شماره گذرنامه'],
    description: [
      'Enter one Latin letter followed by eight or nine digits without spaces. Uppercase and lowercase letters both work.',
      'شماره را با یک حرف بزرگ یا کوچک انگلیسی شروع کنید و پس از آن هشت یا نه رقم بدون فاصله بنویسید.',
    ],
    valid: 'A12345678',
    invalid: 'AB12345678',
    helpers: ['isPassport'],
  },
  {
    group: 'contact',
    schema: 'vMobile',
    title: ['Mobile number', 'شماره موبایل'],
    description: [
      'Check a mobile number with a leading zero, an international prefix or neither.',
      'شمارهٔ موبایل را با صفر اول، پیش‌شمارهٔ بین‌المللی یا بدون پیش‌شماره بررسی کنید.',
    ],
    valid: '۰۹۱۲۱۲۳۴۵۶۷',
    invalid: '0912',
    helpers: ['isIranianMobile', 'getMobileOperator'],
  },
  {
    group: 'contact',
    schema: 'vLandline',
    title: ['Landline', 'تلفن ثابت'],
    description: [
      'Include the three-digit area code starting with zero, then eight digits. The area code must appear in the built-in list.',
      'ابتدا کد سه‌رقمی شهر را با صفر و سپس شمارهٔ هشت‌رقمی را بنویسید. کد شهر باید در فهرست کتابخانه باشد.',
    ],
    valid: '02112345678',
    invalid: '0211234567',
    helpers: ['isLandline', 'getLandlineInfo'],
  },
  {
    group: 'contact',
    schema: 'vPostalCode',
    title: ['Postal code', 'کد پستی'],
    description: [
      'Enter ten digits with a nonzero first digit. A valid format does not guarantee delivery to an address.',
      'کد پستی باید ده رقم داشته باشد و با صفر شروع نشود. درست بودن قالب به معنی امکان تحویل مرسوله به آن نشانی نیست.',
    ],
    valid: '1111112345',
    invalid: '0111112345',
    helpers: ['isPostalCode', 'getPostalCodeInfo'],
  },
  {
    group: 'banking',
    schema: 'vCardNumber',
    title: ['Bank card', 'شماره کارت'],
    description: [
      'Check a 16-digit card number using the Luhn checksum. Spaces and hyphens are ignored during validation. An all-zero number fails.',
      'شماره کارت ۱۶ رقمی با الگوریتم لون بررسی می‌شود. فاصله و خط تیره در محاسبه نادیده گرفته می‌شوند. شماره‌ای که همهٔ رقم‌هایش صفر باشد پذیرفته نمی‌شود.',
    ],
    valid: '6274-1219-4006-7465',
    invalid: '6274-1219-4006-7466',
    helpers: ['isCardNumber', 'getBankInfo'],
  },
  {
    group: 'banking',
    schema: 'vSheba',
    title: ['Sheba (IBAN)', 'شماره شبا'],
    description: [
      'Enter IR followed by 24 digits. The check accepts either letter case, spaces and hyphens, then verifies the IBAN checksum.',
      'پس از IR باید ۲۴ رقم بیاید. حروف بزرگ و کوچک، فاصله و خط تیره مجازند. رقم‌های کنترلی شبا هم بررسی می‌شوند.',
    ],
    valid: 'IR380570036181016016016101',
    invalid: 'IR380570036181016016016102',
    helpers: ['isSheba', 'getFinancialInfo'],
  },
  {
    group: 'banking',
    schema: 'vFinancial',
    title: ['Card or Sheba', 'کارت یا شبا'],
    description: [
      'Use one field for either a bank card or an Iranian IBAN. The input must pass one of the two checksum rules.',
      'اگر برای شماره کارت و شبا یک فیلد دارید، از این قاعده استفاده کنید. ورودی باید یکی از دو بررسی شماره کارت یا شبا را با موفقیت بگذراند.',
    ],
    valid: '6274121940067465',
    invalid: 'IR1234',
    helpers: ['isFinancialValue', 'getFinancialInfo'],
  },
  {
    group: 'billing',
    schema: 'vBillId',
    title: ['Bill ID', 'شناسه قبض'],
    description: [
      'Check a 6–13 digit bill identifier, including the final check digit. Use the paired validator when you also have a payment ID.',
      'شناسه قبض باید ۶ تا ۱۳ رقم داشته باشد. رقم کنترلی آخر هم بررسی می‌شود. اگر شناسه پرداخت را هم دارید، دو شناسه را با هم بررسی کنید.',
    ],
    valid: '7069335002224',
    invalid: '7069335002225',
    helpers: ['isBillIdValid', 'getBillInfo'],
  },
  {
    group: 'billing',
    schema: 'vPaymentId',
    title: ['Payment ID', 'شناسه پرداخت'],
    description: [
      'Check only the 6–13 digit format when the bill ID is unavailable. Use vBillPayment to check whether the identifiers match.',
      'وقتی شناسه قبض را ندارید، فقط قالب ۶ تا ۱۳ رقمی شناسه پرداخت را بررسی کنید. برای تطبیق دو شناسه از vBillPayment استفاده کنید.',
    ],
    valid: '139540469',
    invalid: '13954',
    helpers: ['isPaymentId'],
  },
  {
    group: 'billing',
    schema: 'vBillPayment',
    title: ['Bill and payment IDs', 'تطبیق قبض و پرداخت'],
    description: [
      'Provide both billId and paymentId as strings. A mismatched payment checksum raises an issue on paymentId.',
      'هر دو شناسه را به‌صورت رشته وارد کنید. اگر رقم‌های کنترلی پرداخت با قبض سازگار نباشند، خطا روی فیلد paymentId ثبت می‌شود.',
    ],
    valid: '139540469',
    invalid: '139540468',
    helpers: ['isPaymentIdValid', 'getBillInfo'],
  },
  {
    group: 'amounts',
    schema: 'vToman',
    title: ['Toman', 'تومان'],
    description: [
      'Parse a number, a grouped string or Persian words into a numeric amount in toman. No conversion between rial and toman takes place.',
      'عدد، رشتهٔ دارای جداکننده یا مبلغ به حروف فارسی را به عدد تبدیل کنید. واحد مبلغ تومان می‌ماند و به ریال تبدیل نمی‌شود.',
    ],
    valid: '۲٬۵۰۰',
    invalid: '-1',
    helpers: ['transformToCurrency', 'numberToText'],
  },
  {
    group: 'amounts',
    schema: 'vRial',
    title: ['Rial', 'ریال'],
    description: [
      'Parse an amount already expressed in rial. The parser is the same as vToman and does not multiply the input by ten.',
      'مبلغی را که از قبل به ریال است به عدد تبدیل کنید. این قاعده مانند vToman عمل می‌کند و مقدار را در ده ضرب نمی‌کند.',
    ],
    valid: 'دو هزار و پانصد',
    invalid: '-10',
    helpers: ['transformToCurrency', 'formatCurrency'],
  },
  {
    group: 'amounts',
    schema: 'vCurrencyRich',
    title: ['Formatted amount', 'مبلغ به عدد و حروف'],
    description: [
      'Get the numeric value, comma-separated display string and Persian words from a string or number. Negative values are allowed by default.',
      'رشته یا عدد را وارد کنید تا مقدار عددی، نمایش سه‌رقمی با ویرگول و مبلغ به حروف فارسی را بگیرید. عدد منفی هم به‌طور پیش‌فرض مجاز است.',
    ],
    valid: '۲٫۵ میلیون',
    invalid: 'abc',
    helpers: ['formatCurrency', 'numberToText'],
  },
  {
    group: 'other',
    schema: 'vJalaliDate',
    title: ['Jalali date', 'تاریخ شمسی'],
    description: [
      'Use a four-digit year and one or two digits for month and day. Repeat the same separator (slash, dot or hyphen). Leap years use an approximate 33-year cycle.',
      'سال را چهاررقمی و ماه و روز را یک یا دورقمی بنویسید. هر دو جداکننده باید یکسان باشند. می‌توانید از ممیز، نقطه یا خط تیره استفاده کنید. محاسبهٔ کبیسه بر پایهٔ چرخهٔ تقریبی ۳۳ساله است.',
    ],
    valid: '۱۴۰۳/۱۲/۳۰',
    invalid: '۱۴۰۳/۰۷/۳۱',
    helpers: ['isJalaliDate', 'getJalaliDateInfo'],
  },
  {
    group: 'other',
    schema: 'vPlateNumber',
    title: ['Vehicle plate', 'پلاک خودرو'],
    description: [
      'Enter two digits, a letter, three digits and the two-digit region code. The built-in table checks the letter and region together. Spaces and hyphens are optional.',
      'دو رقم، حرف پلاک، سه رقم و کد دورقمی منطقه را به‌ترتیب بنویسید. ترکیب حرف و کد منطقه با جدول کتابخانه تطبیق داده می‌شود. فاصله و خط تیره اختیاری‌اند.',
    ],
    valid: '12ب345-11',
    invalid: '12ب34-11',
    helpers: ['isPlateNumber', 'getPlateInfo'],
  },
  {
    group: 'other',
    schema: 'vPersianText',
    title: ['Persian text', 'متن فارسی'],
    description: [
      'Require at least one Persian letter. Spaces, half-spaces between letters and Arabic kaf and yeh are accepted. Latin letters fail.',
      'متن باید دست‌کم یک حرف فارسی داشته باشد. فاصله، نیم‌فاصله بین دو حرف و کاف و یای عربی مجازند. حروف لاتین پذیرفته نمی‌شوند.',
    ],
    valid: 'محمد‌رضا',
    invalid: 'Hello دنیا',
    helpers: ['isPersianText', 'normalizeText', 'verifyAndNormalize'],
  },
  {
    group: 'wallet',
    schema: 'vCryptoAddress',
    title: ['Wallet address', 'نشانی کیف پول'],
    description: [
      'Check Bitcoin mainnet, Ethereum or Tron address formats. A valid format does not establish ownership or a balance.',
      'قالب نشانی شبکهٔ اصلی بیت‌کوین، اتریوم یا ترون را بررسی کنید. درست بودن قالب، مالکیت یا موجودی کیف پول را تأیید نمی‌کند.',
    ],
    valid: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
    invalid: 'TR7NHqje',
    helpers: ['isCryptoAddress', 'getCryptoInfo'],
  },
];

export const slug = (rule: Rule) =>
  rule.schema
    .slice(1)
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase();

export const action = (rule: Rule) => rule.schema[1]!.toLowerCase() + rule.schema.slice(2);

export function sample(rule: Rule, valid: boolean): string | { billId: string; paymentId: string } {
  const value = valid ? rule.valid : rule.invalid;
  return rule.schema === 'vBillPayment' ? { billId: '7069335002224', paymentId: value } : value;
}

export const playgroundPath = (rule: Rule) =>
  'playground/' + (rule.schema === 'vMobile' ? '' : slug(rule) + '/');

export function ruleBySchema(schema: string): Rule | undefined {
  return rules.find((rule) => rule.schema === schema);
}

export function ruleBySlug(value: string): Rule | undefined {
  return rules.find((rule) => slug(rule) === value);
}

export function translator(lang: Language) {
  const fa = lang === 'fa';
  return (en: string, persian: string) => (fa ? persian : en);
}
