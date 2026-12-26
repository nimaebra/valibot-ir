export type Language = 'en' | 'fa';
export type Translation = [string, string];

export type SubpathDomain =
  | 'shared'
  | 'identity'
  | 'contact'
  | 'banking'
  | 'billing'
  | 'currency'
  | 'date'
  | 'vehicle'
  | 'text'
  | 'crypto';

export interface RuleOptionDoc {
  name: string;
  type: string;
  defaultValue: string;
  description: Translation;
}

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
  domain: SubpathDomain;
  schema: string;
  title: Translation;
  description: Translation;
  valid: string;
  invalid: string;
  helpers: string[];
  options?: RuleOptionDoc[];
  types?: string[];
}

export const rules: Rule[] = [
  {
    group: 'identity',
    domain: 'identity',
    schema: 'vNationalCode',
    title: ['National code', 'کد ملی'],
    description: [
      'Check a ten-digit personal ID and its check digit. Repeated digits fail. Keep the ID as a string to preserve leading zeros.',
      'کد ملی اشخاص حقیقی باید ده رقم داشته باشد و رقم کنترلی آن درست باشد. اگر همهٔ رقم‌ها یکسان باشند، کد پذیرفته نمی‌شود. برای حفظ صفرهای اول از رشته استفاده کنید.',
    ],
    valid: '۱۲۳۴۵۶۷۸۹۱',
    invalid: '۱۲۳۴۵۶۷۸۹۲',
    helpers: ['isNationalCode', 'isMelliCode', 'getNationalCodeInfo'],
    types: ['NationalCodeInfo'],
  },
  {
    group: 'identity',
    domain: 'identity',
    schema: 'vLegalEntityId',
    title: ['Legal entity ID', 'شناسهٔ ملی شخص حقوقی'],
    description: [
      'Check the eleven-digit ID of a company or organization. Repeated digits and trivial zero prefixes fail. This does not confirm registration.',
      'شناسهٔ ملی شرکت یا سازمان یازده رقم دارد. رقم‌های تکراری و پیشوندهای صفر نامعتبر پذیرفته نمی‌شوند. این بررسی ثبت شرکت را تأیید نمی‌کند.',
    ],
    valid: '10100448712',
    invalid: '10100448713',
    helpers: ['isShenaseMelli'],
  },
  {
    group: 'identity',
    domain: 'identity',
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
    domain: 'contact',
    schema: 'vMobile',
    title: ['Mobile number', 'شماره موبایل'],
    description: [
      'Check a mobile number with a leading zero, an international prefix (+98 or 0098) or neither.',
      'شمارهٔ موبایل را با صفر اول، پیش‌شمارهٔ بین‌المللی (+98 یا 0098) یا بدون پیش‌شماره بررسی کنید.',
    ],
    valid: '۰۹۱۲۱۲۳۴۵۶۷',
    invalid: '0912',
    helpers: ['isIranianMobile', 'getMobileOperator'],
    options: [
      {
        name: 'strictZero',
        type: "boolean | 'optional'",
        defaultValue: "'optional'",
        description: [
          "Accept 09..., 9..., +989..., or 00989... ('optional'), require 09... (true), or require 10 digits (false).",
          'در حالت optional پیش‌شماره‌های 0، +98 و 0098 یا بدون پیش‌شماره پذیرفته می‌شوند. مقدار true صفر اول را اجباری می‌کند و false دقیقاً ۱۰ رقم می‌خواهد.',
        ],
      },
      {
        name: 'allowSeparators',
        type: 'boolean',
        defaultValue: 'false',
        description: [
          'Allow spaces and hyphens inside the number during validation.',
          'اجازه می‌دهد فاصله و خط تیره در حین بررسی نادیده گرفته شوند.',
        ],
      },
    ],
    types: ['MobileOptions', 'MobileValidationOptions', 'OperatorInfo'],
  },
  {
    group: 'contact',
    domain: 'contact',
    schema: 'vLandline',
    title: ['Landline', 'تلفن ثابت'],
    description: [
      'Include the three-digit area code starting with zero, then eight digits. Enable allowInternational for +98 or 0098 prefixes.',
      'ابتدا کد سه‌رقمی شهر را با صفر و سپس شمارهٔ هشت‌رقمی را بنویسید. برای پیش‌شمارهٔ +98 یا 0098 گزینهٔ allowInternational را فعال کنید.',
    ],
    valid: '02112345678',
    invalid: '0211234567',
    helpers: ['isLandline', 'getLandlineInfo'],
    options: [
      {
        name: 'allowInternational',
        type: 'boolean',
        defaultValue: 'false',
        description: [
          'Accept +98 and 0098 country prefixes in addition to a leading zero.',
          'پیش‌شماره‌های +98 و 0098 را علاوه بر صفر اول می‌پذیرد.',
        ],
      },
      {
        name: 'allowSeparators',
        type: 'boolean',
        defaultValue: 'false',
        description: [
          'Allow spaces and hyphens inside the number during validation.',
          'اجازه می‌دهد فاصله و خط تیره در حین بررسی نادیده گرفته شوند.',
        ],
      },
    ],
    types: ['LandlineOptions', 'LandlineValidationOptions', 'LandlineInfo'],
  },
  {
    group: 'contact',
    domain: 'contact',
    schema: 'vPostalCode',
    title: ['Postal code', 'کد پستی'],
    description: [
      'Enter ten digits with a nonzero first digit. Enable strict for Iran Post rules or allowHyphen for 5-5 formatting.',
      'کد پستی باید ده رقم داشته باشد و با صفر شروع نشود. برای قواعد دقیق‌تر پست گزینهٔ strict و برای خط تیره allowHyphen را فعال کنید.',
    ],
    valid: '1111112345',
    invalid: '0111112345',
    helpers: ['isPostalCode', 'getPostalCodeInfo'],
    options: [
      {
        name: 'strict',
        type: 'boolean',
        defaultValue: 'false',
        description: [
          'Apply stricter Iran Post digit rules (rejects forbidden 0/2 positions, 4 identical leading digits, and 00000 suffix).',
          'قواعد دقیق‌تر شرکت پست را اعمال می‌کند (حذف ارقام غیرمجاز، چهار رقم یکسان در ابتدا و پایان 00000).',
        ],
      },
      {
        name: 'allowHyphen',
        type: 'boolean',
        defaultValue: 'false',
        description: [
          'Allow a single hyphen separating the two 5-digit halves (e.g. 12345-67890).',
          'وجود یک خط تیره بین دو بخش ۵رقمی را مجاز می‌کند (مثل 12345-67890).',
        ],
      },
    ],
    types: ['PostalCodeOptions', 'PostalCodeValidationOptions', 'PostalCodeInfo'],
  },
  {
    group: 'contact',
    domain: 'contact',
    schema: 'vTrackingCode',
    title: ['Post tracking code', 'کد رهگیری پستی'],
    description: [
      'Check the 24-digit Iran Post barcode format. Repeated digits fail. This checks format only and does not confirm shipment status.',
      'قالب ۲۴رقمی بارکد رهگیری شرکت پست را بررسی می‌کند. رقم‌های تکراری رد می‌شوند. این قاعده فقط قالب را می‌سنجد و وضعیت مرسوله را استعلام نمی‌کند.',
    ],
    valid: '123456789012345678901234',
    invalid: '12345678901234567890123',
    helpers: ['isTrackingCode'],
    options: [
      {
        name: 'allowSeparators',
        type: 'boolean',
        defaultValue: 'false',
        description: [
          'Allow spaces and hyphens between digits during validation.',
          'اجازه می‌دهد فاصله و خط تیره بین ارقام نادیده گرفته شوند.',
        ],
      },
    ],
    types: ['TrackingCodeOptions', 'TrackingCodeValidationOptions'],
  },
  {
    group: 'banking',
    domain: 'banking',
    schema: 'vCardNumber',
    title: ['Bank card', 'شماره کارت'],
    description: [
      'Check a 16-digit card number using the Luhn checksum. Spaces and hyphens are ignored during validation. An all-zero number fails.',
      'شماره کارت ۱۶ رقمی با الگوریتم لون بررسی می‌شود. فاصله و خط تیره در محاسبه نادیده گرفته می‌شوند. شماره‌ای که همهٔ رقم‌هایش صفر باشد پذیرفته نمی‌شود.',
    ],
    valid: '6274-1219-4006-7465',
    invalid: '6274-1219-4006-7466',
    helpers: ['isCardNumber', 'getBankInfo', 'formatCardNumber', 'maskCardNumber'],
    types: ['BankInfo', 'MaskCardOptions'],
  },
  {
    group: 'banking',
    domain: 'banking',
    schema: 'vSheba',
    title: ['Sheba (IBAN)', 'شماره شبا'],
    description: [
      'Enter IR followed by 24 digits. The check accepts either letter case, spaces and hyphens, then verifies the IBAN checksum.',
      'پس از IR باید ۲۴ رقم بیاید. حروف بزرگ و کوچک، فاصله و خط تیره مجازند. رقم‌های کنترلی شبا هم بررسی می‌شوند.',
    ],
    valid: 'IR380570036181016016016101',
    invalid: 'IR380570036181016016016102',
    helpers: ['isSheba', 'getBankFromSheba', 'formatSheba', 'getFinancialInfo'],
    types: ['BankInfo', 'FormatShebaOptions'],
  },
  {
    group: 'banking',
    domain: 'banking',
    schema: 'vFinancial',
    title: ['Card or Sheba', 'کارت یا شبا'],
    description: [
      'Use one field for either a bank card or an Iranian IBAN. The input must pass one of the two checksum rules.',
      'اگر برای شماره کارت و شبا یک فیلد دارید، از این قاعده استفاده کنید. ورودی باید یکی از دو بررسی شماره کارت یا شبا را با موفقیت بگذراند.',
    ],
    valid: '6274121940067465',
    invalid: 'IR1234',
    helpers: ['isFinancialValue', 'getFinancialInfo'],
    types: ['FinancialInfo'],
  },
  {
    group: 'banking',
    domain: 'banking',
    schema: 'vSayadId',
    title: ['Sayad cheque ID', 'شناسه صیاد چک'],
    description: [
      'Check the 16-digit Iranian Sayad cheque identifier format. Repeated digits fail. This checks format only and does not verify cheque registration.',
      'قالب ۱۶رقمی شناسهٔ صیاد چک را بررسی می‌کند. رقم‌های تکراری رد می‌شوند. این قاعده فقط قالب را می‌سنجد و ثبت چک را استعلام نمی‌کند.',
    ],
    valid: '1234567890123456',
    invalid: '1111111111111111',
    helpers: ['isSayadId'],
    options: [
      {
        name: 'allowSeparators',
        type: 'boolean',
        defaultValue: 'false',
        description: [
          'Allow spaces and hyphens between digits during validation.',
          'اجازه می‌دهد فاصله و خط تیره بین ارقام نادیده گرفته شوند.',
        ],
      },
    ],
    types: ['SayadIdOptions', 'SayadIdValidationOptions'],
  },
  {
    group: 'billing',
    domain: 'billing',
    schema: 'vBillId',
    title: ['Bill ID', 'شناسه قبض'],
    description: [
      'Check a 6–13 digit bill identifier, including the final check digit. Use the paired validator when you also have a payment ID.',
      'شناسه قبض باید ۶ تا ۱۳ رقم داشته باشد. رقم کنترلی آخر هم بررسی می‌شود. اگر شناسه پرداخت را هم دارید، دو شناسه را با هم بررسی کنید.',
    ],
    valid: '7069335002224',
    invalid: '7069335002225',
    helpers: ['isBillIdValid', 'getBillInfo'],
    types: ['BillInfo'],
  },
  {
    group: 'billing',
    domain: 'billing',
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
    domain: 'billing',
    schema: 'vBillPayment',
    title: ['Bill and payment IDs', 'تطبیق قبض و پرداخت'],
    description: [
      'Provide both billId and paymentId as strings. A mismatched payment checksum raises an issue on paymentId.',
      'هر دو شناسه را به‌صورت رشته وارد کنید. اگر رقم‌های کنترلی پرداخت با قبض سازگار نباشند، خطا روی فیلد paymentId ثبت می‌شود.',
    ],
    valid: '139540469',
    invalid: '139540468',
    helpers: ['isPaymentIdValid', 'getBillInfo'],
    types: ['BillInfo'],
  },
  {
    group: 'amounts',
    domain: 'currency',
    schema: 'vToman',
    title: ['Toman', 'تومان'],
    description: [
      'Parse a number, a grouped string or Persian words into a numeric amount in toman. No conversion between rial and toman takes place.',
      'عدد، رشتهٔ دارای جداکننده یا مبلغ به حروف فارسی را به عدد تبدیل کنید. واحد مبلغ تومان می‌ماند و به ریال تبدیل نمی‌شود.',
    ],
    valid: '۲٬۵۰۰',
    invalid: '-1',
    helpers: ['transformToCurrency', 'numberToText', 'tomanToRial', 'rialToToman'],
    options: [
      {
        name: 'min',
        type: 'number',
        defaultValue: '0',
        description: [
          'Inclusive minimum amount within safe integer range.',
          'حداقل مبلغ مجاز (شامل خود مقدار) در محدودهٔ اعداد امن.',
        ],
      },
      {
        name: 'max',
        type: 'number',
        defaultValue: 'Number.MAX_SAFE_INTEGER',
        description: [
          'Inclusive maximum amount within safe integer range.',
          'حداکثر مبلغ مجاز (شامل خود مقدار) در محدودهٔ اعداد امن.',
        ],
      },
    ],
    types: ['CurrencyOptions', 'FormatCurrencyOptions'],
  },
  {
    group: 'amounts',
    domain: 'currency',
    schema: 'vRial',
    title: ['Rial', 'ریال'],
    description: [
      'Parse an amount already expressed in rial. The parser is the same as vToman and does not multiply the input by ten.',
      'مبلغی را که از قبل به ریال است به عدد تبدیل کنید. این قاعده مانند vToman عمل می‌کند و مقدار را در ده ضرب نمی‌کند.',
    ],
    valid: 'دو هزار و پانصد',
    invalid: '-10',
    helpers: ['transformToCurrency', 'formatCurrency'],
    options: [
      {
        name: 'min',
        type: 'number',
        defaultValue: '0',
        description: [
          'Inclusive minimum amount within safe integer range.',
          'حداقل مبلغ مجاز (شامل خود مقدار) در محدودهٔ اعداد امن.',
        ],
      },
      {
        name: 'max',
        type: 'number',
        defaultValue: 'Number.MAX_SAFE_INTEGER',
        description: [
          'Inclusive maximum amount within safe integer range.',
          'حداکثر مبلغ مجاز (شامل خود مقدار) در محدودهٔ اعداد امن.',
        ],
      },
    ],
    types: ['CurrencyOptions', 'FormatCurrencyOptions'],
  },
  {
    group: 'amounts',
    domain: 'currency',
    schema: 'vCurrencyRich',
    title: ['Formatted amount', 'مبلغ به عدد و حروف'],
    description: [
      'Get the numeric value, comma-separated display string and Persian words from a string or number. Negative values are allowed by default.',
      'رشته یا عدد را وارد کنید تا مقدار عددی، نمایش سه‌رقمی با ویرگول و مبلغ به حروف فارسی را بگیرید. عدد منفی هم به‌طور پیش‌فرض مجاز است.',
    ],
    valid: '۲٫۵ میلیون',
    invalid: 'abc',
    helpers: ['formatCurrency', 'numberToText'],
    options: [
      {
        name: 'min',
        type: 'number',
        defaultValue: 'Number.MIN_SAFE_INTEGER',
        description: [
          'Inclusive minimum amount (negatives allowed by default).',
          'حداقل مبلغ مجاز (اعداد منفی به‌طور پیش‌فرض پذیرفته می‌شوند).',
        ],
      },
      {
        name: 'max',
        type: 'number',
        defaultValue: 'Number.MAX_SAFE_INTEGER',
        description: [
          'Inclusive maximum amount within safe integer range.',
          'حداکثر مبلغ مجاز در محدودهٔ اعداد امن.',
        ],
      },
    ],
    types: ['CurrencyOptions', 'CurrencyInfo'],
  },
  {
    group: 'other',
    domain: 'date',
    schema: 'vJalaliDate',
    title: ['Jalali date', 'تاریخ شمسی'],
    description: [
      'Use a four-digit year (1–3177) and consistent slash, dot, or hyphen separators. Leap years use the exact Borkowski algorithm with optional min/max bounds and Gregorian conversion helpers.',
      'سال را چهاررقمی (۱ تا ۳۱۷۷) و جداکننده‌ها را یکسان بنویسید (ممیز، نقطه یا خط تیره). محاسبهٔ کبیسه با الگوریتم دقیق بورکوفسکی انجام می‌شود و از بازهٔ min/max و تبدیل به میلادی پشتیبانی می‌کند.',
    ],
    valid: '۱۴۰۳/۱۲/۳۰',
    invalid: '۱۴۰۳/۰۷/۳۱',
    helpers: [
      'isJalaliDate',
      'isJalaliLeapYear',
      'getJalaliDateInfo',
      'jalaliToGregorian',
      'gregorianToJalali',
      'toGregorianDate',
    ],
    options: [
      {
        name: 'min',
        type: 'string',
        defaultValue: 'undefined',
        description: [
          'Inclusive minimum Jalali date string (e.g. "1400/01/01").',
          'حداقل تاریخ شمسی مجاز به‌صورت شامل (مثلاً "1400/01/01").',
        ],
      },
      {
        name: 'max',
        type: 'string',
        defaultValue: 'undefined',
        description: [
          'Inclusive maximum Jalali date string (e.g. "1410/12/29").',
          'حداکثر تاریخ شمسی مجاز به‌صورت شامل (مثلاً "1410/12/29").',
        ],
      },
    ],
    types: [
      'JalaliDateOptions',
      'JalaliDateValidationOptions',
      'JalaliDateInfo',
      'JalaliDateParts',
      'GregorianDate',
    ],
  },
  {
    group: 'other',
    domain: 'vehicle',
    schema: 'vPlateNumber',
    title: ['Vehicle plate', 'پلاک خودرو'],
    description: [
      'Enter two digits, a letter, three digits and the two-digit region code. The built-in table checks the letter and region together. Spaces and hyphens are optional.',
      'دو رقم، حرف پلاک، سه رقم و کد دورقمی منطقه را به‌ترتیب بنویسید. ترکیب حرف و کد منطقه با جدول کتابخانه تطبیق داده می‌شود. فاصله و خط تیره اختیاری‌اند.',
    ],
    valid: '12ب345-11',
    invalid: '12ب34-11',
    helpers: ['isPlateNumber', 'getPlateInfo'],
    types: ['PlateInfo'],
  },
  {
    group: 'other',
    domain: 'vehicle',
    schema: 'vMotorcyclePlate',
    title: ['Motorcycle plate', 'پلاک موتورسیکلت'],
    description: [
      'Enter a 3-digit city code followed by a 5-digit serial number. Spaces and hyphens are optional. Validated against built-in Iranian city-code ranges.',
      'کد سه‌رقمی شهر و سپس سریال پنج‌رقمی را وارد کنید. فاصله و خط تیره اختیاری‌اند و کد شهر با جدول داخلی تطبیق داده می‌شود.',
    ],
    valid: '123-45678',
    invalid: '123-00000',
    helpers: ['isMotorcyclePlate', 'getMotorcyclePlateInfo'],
    types: ['MotorcyclePlateInfo'],
  },
  {
    group: 'other',
    domain: 'text',
    schema: 'vPersianText',
    title: ['Persian text', 'متن فارسی'],
    description: [
      'Require at least one Persian letter. Spaces, half-spaces between letters and Arabic kaf and yeh are accepted. Latin letters fail.',
      'متن باید دست‌کم یک حرف فارسی داشته باشد. فاصله، نیم‌فاصله بین دو حرف و کاف و یای عربی مجازند. حروف لاتین پذیرفته نمی‌شوند.',
    ],
    valid: 'محمد‌رضا',
    invalid: 'Hello دنیا',
    helpers: ['isPersianText', 'normalizeText', 'verifyAndNormalize'],
    options: [
      {
        name: 'allowDigits',
        type: 'boolean',
        defaultValue: 'false',
        description: [
          'Accept Persian, Arabic-Indic, and ASCII digits.',
          'پذیرش ارقام فارسی، عربی و انگلیسی.',
        ],
      },
      {
        name: 'allowPunctuation',
        type: 'boolean',
        defaultValue: 'false',
        description: [
          'Accept common Persian and Latin punctuation (،؛؟«»….,;:!?()-).',
          'پذیرش نشانه‌های نگارشی رایج فارسی و انگلیسی.',
        ],
      },
    ],
    types: ['PersianTextOptions', 'PersianTextValidationOptions'],
  },
  {
    group: 'wallet',
    domain: 'crypto',
    schema: 'vCryptoAddress',
    title: ['Wallet address', 'نشانی کیف پول'],
    description: [
      'Check Bitcoin mainnet, Ethereum or Tron address formats. A valid format does not establish ownership or a balance.',
      'قالب نشانی شبکهٔ اصلی بیت‌کوین، اتریوم یا ترون را بررسی کنید. درست بودن قالب، مالکیت یا موجودی کیف پول را تأیید نمی‌کند.',
    ],
    valid: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
    invalid: 'TR7NHqje',
    helpers: ['isCryptoAddress', 'getCryptoInfo'],
    options: [
      {
        name: 'ticker',
        type: "'BTC' | 'ETH' | 'TRX'",
        defaultValue: 'undefined',
        description: [
          'Restrict validation to a single mainnet. Omit to accept any of the three.',
          'اعتبارسنجی را به یک شبکه محدود می‌کند. بدون این گزینه هر سه شبکه مجازند.',
        ],
      },
    ],
    types: ['CryptoOptions', 'CryptoInfo'],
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
