import { describe, expect, it } from 'vitest';
import * as v from 'valibot';
import { normalizeText } from '../shared/actions.ts';
import { persianText, vPersianText } from './actions.ts';
import { isPersianText } from './rules.ts';

describe('Persian text', () => {
  it.each(['علی رضایی', 'محمد‌رضا', 'کیان', 'علي', 'كتاب', 'آب', 'مسئول', '  خانه  '])(
    'preserves %s',
    (input) => {
      expect(isPersianText(input)).toBe(true);
      expect(v.parse(vPersianText(), input)).toBe(input);
    },
  );

  it.each([
    '',
    '   ',
    '\u200c',
    '\u200cسلام',
    'سلام\u200c',
    'می\u200c\u200cروم',
    'پلاک\u200c۱',
    'الف\tب',
    'سلام\n',
    'نام\u200f',
    'سَلام',
    'آرِش',
    'Hello دنیا',
    'سلام🙂',
    'سلام@',
    '۱۲۳',
    '?!',
  ])('rejects %j even with both options enabled', (input) => {
    const options = { allowDigits: true, allowPunctuation: true };
    expect(isPersianText(input, options)).toBe(false);
    expect(v.is(vPersianText(options), input)).toBe(false);
  });

  it.each([
    ['پلاک 12', true, false],
    ['محصول شماره ۱۲', true, false],
    ['طبقه ٣', true, false],
    ['سلام، خوبی؟', false, true],
    ['«خانه» (شمالی)!', false, true],
    ['پلاک ۱۲، واحد ۳', true, true],
  ] as const)('checks options independently for %s', (input, needsDigits, needsPunctuation) => {
    expect(isPersianText(input)).toBe(false);
    for (const allowDigits of [false, true]) {
      for (const allowPunctuation of [false, true]) {
        const options = { allowDigits, allowPunctuation };
        const valid = (!needsDigits || allowDigits) && (!needsPunctuation || allowPunctuation);
        expect(isPersianText(input, options)).toBe(valid);
        expect(v.is(vPersianText(options), input)).toBe(valid);
        expect(v.is(v.pipe(v.string(), persianText(options)), input)).toBe(valid);
      }
    }
  });

  it.each(['آرش', 'رؤیا', 'مسئول', 'آب‌وهوا', 'مدرسۀ'])(
    'accepts equivalent spellings of %s without rewriting them',
    (name) => {
      const input = name.normalize('NFD');
      expect(input).not.toBe(name);
      expect(isPersianText(input)).toBe(true);
      expect(v.parse(vPersianText(), input)).toBe(input);
      expect(v.parse(v.pipe(v.string(), persianText()), input)).toBe(input);
    },
  );

  it('rejects ZWNJ adjacent to spaces, digits, or punctuation', () => {
    const options = { allowDigits: true, allowPunctuation: true };
    for (const input of ['علی \u200cرضا', 'علی\u200c رضا', 'پلاک\u200c۱۲', 'سلام\u200c، خوبی']) {
      expect(isPersianText(input, options)).toBe(false);
    }
    expect(isPersianText('آ')).toBe(true);
    expect(isPersianText('  محمد\u200cرضا  ')).toBe(true);
  });

  it('only normalizes when requested', () => {
    const text = 'كيان ۱۲';
    const check = persianText({ allowDigits: true });
    expect(v.parse(v.pipe(v.string(), check), text)).toBe(text);
    expect(v.parse(v.pipe(v.string(), normalizeText(), check), text)).toBe('کیان 12');
  });

  it('uses the selected message for schema and action errors', () => {
    for (const [options, expected] of [
      [{}, 'متن فارسی نامعتبر است'],
      [{ locale: 'en' }, 'Invalid Persian text'],
      [{ locale: 'en', message: 'Enter a Persian label' }, 'Enter a Persian label'],
    ] as const) {
      for (const schema of [vPersianText(options), v.pipe(v.string(), persianText(options))]) {
        expect(v.safeParse(schema, 'bad').issues?.[0].message).toBe(expected);
      }
    }
  });
});
