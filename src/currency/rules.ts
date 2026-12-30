import { verifyAndNormalize } from '../shared/normalize.ts';

const NUM_WORDS: Record<string, number> = {
  صفر: 0,
  یک: 1,
  دو: 2,
  سه: 3,
  چهار: 4,
  پنج: 5,
  شش: 6,
  شیش: 6,
  هفت: 7,
  هشت: 8,
  نه: 9,
  ده: 10,
  یازده: 11,
  دوازده: 12,
  سیزده: 13,
  چهارده: 14,
  پانزده: 15,
  شانزده: 16,
  هفده: 17,
  هجده: 18,
  نوزده: 19,
  بیست: 20,
  سی: 30,
  چهل: 40,
  پنجاه: 50,
  شصت: 60,
  هفتاد: 70,
  هشتاد: 80,
  نود: 90,
  صد: 100,
  یکصد: 100,
  دویست: 200,
  سیصد: 300,
  چهارصد: 400,
  پانصد: 500,
  ششصد: 600,
  هفتصد: 700,
  هشتصد: 800,
  نهصد: 900,
  هزار: 1_000,
  یکهزار: 1_000,
  یکہزار: 1_000,
  میلیون: 1_000_000,
  ملیون: 1_000_000,
  میلیارد: 1_000_000_000,
  میلیار: 1_000_000_000,
  تریلیون: 1e12,
  کوادریلیون: 1e15,
  همت: 1_000_000_000_000,
};

const ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
const TENS = ['', 'ده', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const TEENS = [
  'ده',
  'یازده',
  'دوازده',
  'سیزده',
  'چهارده',
  'پانزده',
  'شانزده',
  'هفده',
  'هجده',
  'نوزده',
];
const HUNDREDS = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
const SCALES = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون', 'کوادریلیون'];

function numericAmount(text: string): number | null {
  if (!/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?|\.\d+)$/.test(text)) return null;
  const amount = Number(text.replaceAll(',', ''));
  return amount === 0 ? 0 : amount;
}

export function transformToCurrency(input: string | number): number | null {
  const amount = parseAmount(input);
  return amount !== null && Math.abs(amount) <= Number.MAX_SAFE_INTEGER ? amount : null;
}

function parseAmount(input: string | number): number | null {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return null;
    return input === 0 ? 0 : input;
  }
  const text = verifyAndNormalize(input)
    .replaceAll('\u200c', ' ')
    .trim()
    .replace(/(?:تومان|ریال)$/u, '')
    .trim()
    .replaceAll('٬', ',')
    .replaceAll('٫', '.');
  if (!text) return null;
  const numeric = numericAmount(text);
  if (numeric !== null) return numeric;

  const tokens = text.split(/\s+/);
  const negative = tokens[0] === 'منفی';
  if (negative) tokens.shift();
  if (!tokens.length) return null;
  let total = 0;
  let block: number | undefined;
  let previousScale = Infinity;
  let conjunction = false;
  let previousNumeric = false;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!token) return null;
    if (token === 'و') {
      if (i === 0 || conjunction || i === tokens.length - 1) return null;
      conjunction = true;
      continue;
    }
    const word = Object.hasOwn(NUM_WORDS, token) ? NUM_WORDS[token] : undefined;
    const value = word ?? numericAmount(token);
    if (value === null || value < 0 || (previousNumeric && word === undefined)) return null;
    const hadConjunction = conjunction;
    previousNumeric = word === undefined;
    conjunction = false;
    // Only named scales multiply the current group. Zero is an explicit coefficient.
    if (word !== undefined && word >= 1000) {
      if (word >= previousScale || (hadConjunction && block !== undefined)) return null;
      previousScale = word;
      total += (block ?? 1) * word;
      block = undefined;
      continue;
    }
    let addend = value;
    if (
      tokens[i + 1] === 'صد' &&
      (value === 30 || (Number.isInteger(value) && value >= 1 && value <= 9))
    ) {
      // Preserve the reference's colloquial spelling of سیصد as سی صد.
      addend = value === 30 ? 300 : value * 100;
      i++;
    }
    block = (block ?? 0) + addend;
  }
  const amount = total + (block ?? 0);
  const signed = negative ? -amount : amount;
  return signed === 0 ? 0 : signed;
}

function wordAt(words: readonly string[], index: number): string {
  const word = words[index];
  if (word === undefined) throw new RangeError('Unsupported currency word index');
  return word;
}

export function numberToText(num: number | string): string {
  let n = parseAmount(num);
  if (n !== null && Math.abs(n) > Number.MAX_SAFE_INTEGER)
    throw new RangeError('Amount exceeds safe numeric range');
  if (n === null || n === 0) return 'صفر';

  if (n < 0) return 'منفی ' + numberToText(-n);
  if (!Number.isInteger(n)) {
    const fraction = formatCurrency(n).split('.')[1] ?? '';
    return (
      numberToText(Math.trunc(n)) +
      ' ممیز ' +
      [...fraction].map((digit) => numberToText(Number(digit))).join(' ')
    );
  }

  const parts: string[] = [];
  let scaleIndex = 0;

  while (n > 0) {
    const chunk = n % 1000;
    if (chunk > 0) {
      const chunkText = convertChunk(chunk);
      const scale = wordAt(SCALES, scaleIndex);
      const fullChunk = scale ? `${chunkText} ${scale}` : chunkText;
      parts.unshift(fullChunk);
    }
    n = Math.floor(n / 1000);
    scaleIndex++;
  }

  return parts.join(' و ');
}

function convertChunk(n: number): string {
  if (n === 0) return '';

  const result: string[] = [];

  const h = Math.floor(n / 100);
  if (h > 0) {
    result.push(wordAt(HUNDREDS, h));
    n %= 100;
  }

  if (n > 0) {
    if (n < 10) {
      result.push(wordAt(ONES, n));
    } else if (n >= 10 && n < 20) {
      result.push(wordAt(TEENS, n - 10));
    } else {
      const t = Math.floor(n / 10);
      const o = n % 10;
      result.push(wordAt(TENS, t));
      if (o > 0) result.push(wordAt(ONES, o));
    }
  }

  return result.join(' و ');
}

/** Options for `formatCurrency`. */
export interface FormatCurrencyOptions {
  /** Number formatting locale (`'en'` by default for backwards compatibility). */
  locale?: 'en' | 'fa';
  /** Optional unit label appended after the formatted amount. */
  currency?: 'toman' | 'rial';
}

/** Convert a Toman amount (number, grouped string, or Persian words) to Rial. */
export function tomanToRial(amount: number | string): number | null {
  const value = transformToCurrency(amount);
  if (value === null) return null;
  const rial = value * 10;
  if (Math.abs(rial) > Number.MAX_SAFE_INTEGER) return null;
  return rial === 0 ? 0 : rial;
}

/** Convert a Rial amount (number, grouped string, or Persian words) to Toman. */
export function rialToToman(amount: number | string): number | null {
  const value = transformToCurrency(amount);
  if (value === null) return null;
  const toman = value / 10;
  return toman === 0 ? 0 : toman;
}

/** Format an amount with thousands separators and optional locale/unit label. */
export function formatCurrency(amount: number | string, options?: FormatCurrencyOptions): string {
  const value = transformToCurrency(amount);
  if (value === null) return '';
  const locale = options?.locale ?? 'en';
  const formatted = new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : 'en-US', {
    maximumSignificantDigits: 17,
  }).format(value);
  if (!options?.currency) return formatted;
  if (locale === 'fa') {
    return `${formatted} ${options.currency === 'toman' ? 'تومان' : 'ریال'}`;
  }
  return `${formatted} ${options.currency === 'toman' ? 'Toman' : 'Rial'}`;
}
