import { test, expect, describe } from 'vitest';
import * as v from 'valibot';

import {
  normalizePersian,
  toEnglishDigits,
  toPersianDigits,
  verifyAndNormalize,
} from './normalize.ts';
import {
  normalizeDigits,
  normalizeInput,
  normalizePersianText,
  normalizeText,
  persianDigits,
  preprocessNumber,
  stringRule,
} from './actions.ts';
import { isPersianText } from '../text/rules.ts';

describe('verifyAndNormalize', () => {
  test('should normalize Persian digits', () => {
    expect(verifyAndNormalize('۱۲۳۴۵۶۷۸۹۰')).toBe('1234567890');
  });

  test('should normalize Arabic digits', () => {
    expect(verifyAndNormalize('١٢٣٤٥٦٧٨٩٠')).toBe('1234567890');
  });

  test('should normalize Arabic characters', () => {
    expect(verifyAndNormalize('ي ك')).toBe('ی ک');
  });

  test('should handle mixed input', () => {
    expect(verifyAndNormalize('مبلغ ۱۲۰۰۰ ریال')).toBe('مبلغ 12000 ریال');
  });

  test('should handle empty string', () => {
    expect(verifyAndNormalize('')).toBe('');
  });

  test('should preserve surrogate pairs and non-digit text', () => {
    expect(verifyAndNormalize('سلام 🙂 ١٢۳ 4')).toBe('سلام 🙂 123 4');
    expect(toEnglishDigits('۰١۲٣۴٥۶٧۸٩abc🙂')).toBe('0123456789abc🙂');
  });
});

describe('toPersianDigits', () => {
  test('converts ASCII and Arabic-Indic digits to Persian digits', () => {
    expect(toPersianDigits('0123456789')).toBe('۰۱۲۳۴۵۶۷۸۹');
    expect(toPersianDigits('٠١٢٣٤٥٦٧٨٩')).toBe('۰۱۲۳۴۵۶۷۸۹');
    expect(toPersianDigits('کد 123 و ٤٥٦')).toBe('کد ۱۲۳ و ۴۵۶');
    expect(toPersianDigits('🙂')).toBe('🙂');
    expect(toPersianDigits('')).toBe('');
  });
});

describe('normalizePersian', () => {
  test('normalizes digits, Arabic letters, diacritics, kashida, ZWNJ and spaces', () => {
    expect(normalizePersian('  سَـلام   عَلى  كَرِيمى\u200c\u200cها  ۱۲۳  ')).toBe(
      'سلام علی کریمی\u200cها 123',
    );
    expect(normalizePersian('  محمد \u200c رضا  ')).toBe('محمد\u200cرضا');
    expect(normalizePersian('سلام\t\u200c\tدنیا')).toBe('سلام\u200cدنیا');
    expect(normalizePersian('')).toBe('');
  });

  test('preserves NFD-decomposed letters like maddah and hamza before stripping diacritics', () => {
    for (const word of ['آرش', 'مسئول', 'رؤیا', 'آب\u200cوهوا']) {
      const normalized = normalizePersian(word.normalize('NFD'));
      expect(normalized).toBe(word);
      expect(isPersianText(normalized)).toBe(true);
    }
  });

  test('strips leading and trailing ZWNJs and stays idempotent', () => {
    expect(normalizePersian('\u200cسلام\u200c')).toBe('سلام');
    expect(normalizePersian(' \u200c \u200cمحمد\u200cرضا\u200c \u200c ')).toBe('محمد\u200cرضا');
    expect(normalizePersian('\u200c\u200c')).toBe('');
    expect(isPersianText(normalizePersian('\u200cسلام\u200c'))).toBe(true);

    const messy = '  \u200cآرش\u200c\u200c  كَرِيمى  ';
    const once = normalizePersian(messy);
    expect(normalizePersian(once)).toBe(once);
  });
});

describe('shared pipeline actions', () => {
  test('normalizeDigits, normalizeText, persianDigits and normalizePersianText transform inside a pipe', () => {
    expect(v.parse(v.pipe(v.string(), normalizeDigits()), '۰۹١۲')).toBe('0912');
    expect(v.parse(v.pipe(v.string(), normalizeText()), 'علي ١۲')).toBe('علی 12');
    expect(v.parse(v.pipe(v.string(), persianDigits()), '0912')).toBe('۰۹۱۲');
    expect(v.parse(v.pipe(v.string(), normalizePersianText()), '  سَـلام  كريم  ')).toBe(
      'سلام کریم',
    );
  });

  test('normalizeInput replaces preprocessNumber while keeping alias compatible', () => {
    expect(preprocessNumber).toBe(normalizeInput);
    expect(v.parse(normalizeInput(v.string()), 'علي ۱۲۳')).toBe('علی 123');
    expect(v.parse(normalizeInput(v.number()), 42)).toBe(42);
    expect(v.parse(normalizeInput(v.null()), null)).toBeNull();
    expect(v.parse(normalizeInput(v.undefined()), undefined)).toBeUndefined();
    const obj = { a: 1 };
    expect(v.parse(normalizeInput(v.object({ a: v.number() })), obj)).toEqual(obj);
  });

  test('stringRule supports dynamic ErrorMessage callbacks', () => {
    const rule = stringRule('melliCode', (value) => value === 'ok');
    const result = v.safeParse(
      rule.schema({ message: (issue) => `Bad value: ${String(issue.input)}` }),
      'nope',
    );
    expect(result.success).toBe(false);
    expect(result.issues?.[0]?.message).toBe('Bad value: nope');
  });
});
