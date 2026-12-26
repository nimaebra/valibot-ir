import { test, expect, describe } from 'vitest';
import * as v from 'valibot';

import { normalizePersian, toPersianDigits, verifyAndNormalize } from './normalize.ts';
import {
  normalizeInput,
  normalizePersianText,
  persianDigits,
  preprocessNumber,
  stringRule,
} from './actions.ts';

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
});

describe('toPersianDigits', () => {
  test('converts ASCII and Arabic-Indic digits to Persian digits', () => {
    expect(toPersianDigits('0123456789')).toBe('۰۱۲۳۴۵۶۷۸۹');
    expect(toPersianDigits('٠١٢٣٤٥٦٧٨٩')).toBe('۰۱۲۳۴۵۶۷۸۹');
    expect(toPersianDigits('کد 123 و ٤٥٦')).toBe('کد ۱۲۳ و ۴۵۶');
  });
});

describe('normalizePersian', () => {
  test('normalizes digits, Arabic letters, diacritics, kashida, ZWNJ and spaces', () => {
    expect(normalizePersian('  سَـلام   عَلى  كَرِيمى\u200c\u200cها  ۱۲۳  ')).toBe(
      'سلام علی کریمی\u200cها 123',
    );
    expect(normalizePersian('  محمد \u200c رضا  ')).toBe('محمد\u200cرضا');
    expect(normalizePersian('')).toBe('');
  });
});

describe('shared pipeline actions', () => {
  test('persianDigits and normalizePersianText transform inside a pipe', () => {
    expect(v.parse(v.pipe(v.string(), persianDigits()), '0912')).toBe('۰۹۱۲');
    expect(v.parse(v.pipe(v.string(), normalizePersianText()), '  سَـلام  كريم  ')).toBe(
      'سلام کریم',
    );
  });

  test('normalizeInput replaces preprocessNumber while keeping alias compatible', () => {
    expect(preprocessNumber).toBe(normalizeInput);
    expect(v.parse(normalizeInput(v.string()), 'علي ۱۲۳')).toBe('علی 123');
    expect(v.parse(normalizeInput(v.number()), 42)).toBe(42);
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
