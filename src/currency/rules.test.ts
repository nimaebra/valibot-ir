import { describe, it, expect } from 'vitest';
import {
  transformToCurrency,
  numberToText,
  formatCurrency,
  tomanToRial,
  rialToToman,
} from './rules.ts';
import * as v from 'valibot';
import { vCurrencyRich, vToman, rial } from './actions.ts';

describe('Currency Transformations', () => {
  it('should parse huge numbers from text', () => {
    const text = 'سه همت و صد و بیست میلیارد و پانصد و ده میلیون و سی صد و یازده هزار و چهل و هشت';
    const expected = 3_120_510_311_048;
    expect(transformToCurrency(text)).toBe(expected);
  });

  it('should parse formatted strings', () => {
    expect(transformToCurrency('3,120,510,311,048')).toBe(3_120_510_311_048);
  });

  it('should convert number to text correctly', () => {
    expect(numberToText(2500)).toBe('دو هزار و پانصد');
    expect(numberToText(1000000)).toBe('یک میلیون');
    expect(numberToText(3120510311048)).toBe(
      'سه تریلیون و صد و بیست میلیارد و پانصد و ده میلیون و سیصد و یازده هزار و چهل و هشت',
    );
  });

  it('should format currency', () => {
    expect(formatCurrency(3120510311048)).toBe('3,120,510,311,048');
    expect(formatCurrency(2500, { currency: 'toman' })).toBe('2,500 Toman');
    expect(formatCurrency(25000, { locale: 'en', currency: 'rial' })).toBe('25,000 Rial');
    expect(formatCurrency(2500, { locale: 'fa', currency: 'toman' })).toBe('۲٬۵۰۰ تومان');
    expect(formatCurrency(25000, { locale: 'fa', currency: 'rial' })).toBe('۲۵٬۰۰۰ ریال');
  });

  it('should convert between toman and rial safely', () => {
    expect(tomanToRial(2500)).toBe(25000);
    expect(tomanToRial('۲٬۵۰۰')).toBe(25000);
    expect(tomanToRial(Number.MAX_SAFE_INTEGER)).toBeNull();
    expect(rialToToman(25000)).toBe(2500);
    expect(rialToToman('۲۵٬۰۰۰')).toBe(2500);
    expect(rialToToman('invalid')).toBeNull();
  });
});

it('parses formatted amounts, words and inclusive bounds', () => {
  const schema = vToman({ min: 10, max: 100 });
  for (const x of [10, '۱۰۰', 'ده', '۱۰۰ تومان']) expect(v.is(schema, x)).toBe(true);
  for (const x of [9, 101, NaN, Infinity, '10 rubbish', '1..2', '۱,۰', 'constructor', ''])
    expect(v.is(schema, x)).toBe(false);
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
  for (const input of ['1 2', 'هزار هزار', 'و یک', 'سه و', 'دو و و سه', '9007199254740993'])
    expect(transformToCurrency(input)).toBeNull();
  expect(() => numberToText('9007199254740993')).toThrow(RangeError);
});

it('round trips signed safe integers through Persian words', () => {
  for (const amount of [0, 1, -1, 30, 300, 101, 11001, -123456789, 1e12, Number.MAX_SAFE_INTEGER])
    expect(transformToCurrency(numberToText(amount))).toBe(amount);
});
