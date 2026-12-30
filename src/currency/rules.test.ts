import { describe, it, expect } from 'vitest';
import {
  transformToCurrency,
  numberToText,
  formatCurrency,
  tomanToRial,
  rialToToman,
} from './rules.ts';
import * as v from 'valibot';
import { vCurrencyRich, vToman, vRial, rial } from './actions.ts';

describe('Currency Transformations', () => {
  it('should parse huge numbers from text', () => {
    const text = 'سه همت و صد و بیست میلیارد و پانصد و ده میلیون و سی صد و یازده هزار و چهل و هشت';
    const expected = 3_120_510_311_048;
    expect(transformToCurrency(text)).toBe(expected);
  });

  it('should parse formatted strings and edge forms', () => {
    expect(transformToCurrency('3,120,510,311,048')).toBe(3_120_510_311_048);
    expect(transformToCurrency('.5')).toBe(0.5);
    expect(transformToCurrency('1000تومان')).toBe(1000);
    expect(transformToCurrency('پنج\u200cهزار')).toBe(5000);
    expect(transformToCurrency('یکهزار')).toBe(1000); // Persian ه
    expect(transformToCurrency('یکہزار')).toBe(1000); // Urdu ہ
    expect(transformToCurrency('یک میلیون و هزار')).toBe(1_001_000);
    expect(transformToCurrency('منفی 500')).toBe(-500);
    expect(transformToCurrency(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER);
    expect(transformToCurrency(Number.MAX_SAFE_INTEGER + 1)).toBeNull();
    expect(Object.is(transformToCurrency(-0), 0)).toBe(true);
    expect(Object.is(transformToCurrency('-0'), 0)).toBe(true);
    expect(Object.is(transformToCurrency('منفی صفر'), 0)).toBe(true);
  });

  it('should reject malformed numeric and word expressions', () => {
    for (const invalid of [
      '100.',
      '1,000.',
      'صد و هزار',
      'پنج و هزار',
      'منفی -500',
      'تومان',
      'ریال',
      'منفی',
      '1 2',
      'هزار هزار',
      'و یک',
      'سه و',
      'دو و و سه',
      '9007199254740993',
    ]) {
      expect(transformToCurrency(invalid), `expected null for ${invalid}`).toBeNull();
    }
  });

  it('should convert number to text correctly', () => {
    expect(numberToText(0)).toBe('صفر');
    expect(numberToText(-0)).toBe('صفر');
    expect(numberToText('invalid')).toBe('صفر');
    expect(numberToText(-12.5)).toBe('منفی دوازده ممیز پنج');
    expect(numberToText(1e-7)).toBe('صفر ممیز صفر صفر صفر صفر صفر صفر یک');
    expect(numberToText(2500)).toBe('دو هزار و پانصد');
    expect(numberToText(1000000)).toBe('یک میلیون');
    expect(numberToText(3120510311048)).toBe(
      'سه تریلیون و صد و بیست میلیارد و پانصد و ده میلیون و سیصد و یازده هزار و چهل و هشت',
    );
  });

  it('should format currency', () => {
    expect(formatCurrency(0)).toBe('0');
    expect(formatCurrency(-0)).toBe('0');
    expect(formatCurrency(-1234.5)).toBe('-1,234.5');
    expect(formatCurrency('invalid')).toBe('');
    expect(formatCurrency(3120510311048)).toBe('3,120,510,311,048');
    expect(formatCurrency(2500, { currency: 'toman' })).toBe('2,500 Toman');
    expect(formatCurrency(25000, { locale: 'en', currency: 'rial' })).toBe('25,000 Rial');
    expect(formatCurrency(2500, { locale: 'fa', currency: 'toman' })).toBe('۲٬۵۰۰ تومان');
    expect(formatCurrency(25000, { locale: 'fa', currency: 'rial' })).toBe('۲۵٬۰۰۰ ریال');
  });

  it('should convert between toman and rial safely', () => {
    expect(tomanToRial(2500)).toBe(25000);
    expect(tomanToRial('۲٬۵۰۰')).toBe(25000);
    expect(Object.is(tomanToRial(-0), 0)).toBe(true);
    expect(tomanToRial(Number.MAX_SAFE_INTEGER)).toBeNull();
    expect(tomanToRial('invalid')).toBeNull();
    expect(rialToToman(25000)).toBe(2500);
    expect(rialToToman('۲۵٬۰۰۰')).toBe(2500);
    expect(Object.is(rialToToman(-0), 0)).toBe(true);
    expect(rialToToman('invalid')).toBeNull();
  });
});

it('parses formatted amounts, words and inclusive bounds with distinct messages', () => {
  const schema = vToman({ min: 10, max: 100 });
  for (const x of [10, '۱۰۰', 'ده', '۱۰۰ تومان']) expect(v.is(schema, x)).toBe(true);
  for (const x of [9, 101, NaN, Infinity, '10 rubbish', '1..2', '۱,۰', 'constructor', '', null])
    expect(v.is(schema, x)).toBe(false);

  const enSchema = vRial({ min: 10, max: 100, locale: 'en' });
  expect(v.safeParse(enSchema, 9).issues?.[0]?.message).toBe('Amount is below the minimum limit');
  expect(v.safeParse(enSchema, 101).issues?.[0]?.message).toBe('Amount exceeds the maximum limit');
  expect(v.safeParse(enSchema, 'bad').issues?.[0]?.message).toBe('Invalid currency format');
  expect(v.safeParse(vToman({ min: 10 }), 5).issues?.[0]?.message).toBe('مبلغ کمتر از حد مجاز است');
  expect(v.safeParse(vToman({ max: 10 }), 15).issues?.[0]?.message).toBe(
    'مبلغ بیشتر از حد مجاز است',
  );
  expect(v.safeParse(vToman({ message: 'bad-money' }), 'nope').issues?.[0]?.message).toBe(
    'bad-money',
  );

  expect(v.parse(v.pipe(v.string(), rial()), '٢٬۵۰۰')).toBe(2500);
  expect(v.parse(vCurrencyRich(), 'دو هزار و پانصد')).toEqual({
    value: 2500,
    formatted: '2,500',
    text: 'دو هزار و پانصد',
  });
  expect(v.parse(vCurrencyRich(), 'صفر').formatted).toBe('0');
  expect(numberToText(1.05)).toBe('یک ممیز صفر پنج');
  expect(transformToCurrency(numberToText(1e15))).toBe(1e15);
  expect(() => numberToText(1e20)).toThrow(RangeError);
});

it('rejects unsafe and non-finite amounts without losing precision silently', () => {
  expect(v.is(vCurrencyRich(), Number.MAX_SAFE_INTEGER + 1)).toBe(false);
  expect(v.is(vCurrencyRich(), Infinity)).toBe(false);
  expect(v.is(vToman(), -1)).toBe(false);
  expect(v.parse(vCurrencyRich(), -1).text).toBe('منفی یک');
});

it('distinguishes explicit zero, decimal coefficients and named scales', () => {
  expect(transformToCurrency('صفر میلیون')).toBe(0);
  expect(transformToCurrency('۰ هزار و دو')).toBe(2);
  expect(transformToCurrency('۲٫۵ میلیون تومان')).toBe(2500000);
  expect(transformToCurrency('۱٬۲۰۰ هزار')).toBe(1200000);
  expect(transformToCurrency('دو میلیون و پانصد هزار')).toBe(2500000);
  expect(transformToCurrency('۲ میلیون و پانصد')).toBe(2000500);
  expect(() => numberToText('9007199254740993')).toThrow(RangeError);
});

it('round trips signed safe integers through Persian words', () => {
  for (const amount of [0, 1, -1, 30, 300, 101, 11001, -123456789, 1e12, Number.MAX_SAFE_INTEGER])
    expect(transformToCurrency(numberToText(amount))).toBe(amount);
});
