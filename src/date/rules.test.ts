import { describe, it, expect } from 'vitest';
import * as v from 'valibot';
import {
  isJalaliDate,
  isJalaliLeapYear,
  getJalaliDateInfo,
  jalaliToGregorian,
  gregorianToJalali,
} from './rules.ts';
import { jalaliDate, toGregorianDate, vJalaliDate } from './actions.ts';

const persianIntl = new Intl.DateTimeFormat('en-US-u-ca-persian', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

function intlParts(date: Date) {
  const parts = persianIntl.formatToParts(date);
  return {
    year: Number(parts.find((p) => p.type === 'year')?.value),
    month: Number(parts.find((p) => p.type === 'month')?.value),
    day: Number(parts.find((p) => p.type === 'day')?.value),
  };
}

describe('Jalali Date Validations', () => {
  it('should validate correct dates', () => {
    expect(isJalaliDate('1402/01/01')).toBe(true);
    expect(isJalaliDate('1402-01-01')).toBe(true);
    expect(isJalaliDate('1402/6/31')).toBe(true);
    expect(isJalaliDate('1399/12/30')).toBe(true);
  });

  it('should reject invalid dates including year 0000', () => {
    expect(isJalaliDate('0000/01/01')).toBe(false);
    expect(isJalaliDate('1402/13/01')).toBe(false);
    expect(isJalaliDate('1402/12/30')).toBe(false);
    expect(isJalaliDate('1402/07/31')).toBe(false);
    expect(isJalaliDate('invalid-text')).toBe(false);
    expect(getJalaliDateInfo('0000/01/01')).toMatchObject({ isValid: false, isLeap: false });
  });

  it('should support inclusive min and max bounds with distinct errors', () => {
    const schema = vJalaliDate({ min: '1400/01/01', max: '1405/12/29', locale: 'en' });
    expect(v.is(schema, '1400/01/01')).toBe(true);
    expect(v.is(schema, '1405/12/29')).toBe(true);
    expect(v.safeParse(schema, '1399/12/30').issues?.[0]?.message).toBe(
      'Date is before the minimum allowed date',
    );
    expect(v.safeParse(schema, '1406/01/01').issues?.[0]?.message).toBe(
      'Date is after the maximum allowed date',
    );
    expect(v.safeParse(schema, 'bad').issues?.[0]?.message).toBe('Invalid Date');
    expect(v.parse(v.pipe(v.string(), jalaliDate({ min: '1403/01/01' })), '1403/05/10')).toBe(
      '1403/05/10',
    );
    expect(
      v.safeParse(
        vJalaliDate({
          min: '1400/01/01',
          message: (issue) => `too-early:${String(issue.input)}`,
        }),
        '1399/12/30',
      ).issues?.[0]?.message,
    ).toBe('too-early:1399/12/30');
  });

  it('should extract correct info', () => {
    const info = getJalaliDateInfo('1403/12/30');
    expect(info?.isValid).toBe(true);
    expect(info?.isLeap).toBe(true);
    expect(info?.year).toBe(1403);
  });

  it('should handle persian digits', () => {
    expect(isJalaliDate('۱۴۰۲/۰۱/۰۱')).toBe(true);
  });

  it('matches Intl Persian calendar for Nowruz and leap years from 1300 to 1450', () => {
    for (let jy = 1300; jy <= 1450; jy++) {
      const gNowruz = jalaliToGregorian(jy, 1, 1);
      expect(gNowruz).not.toBeNull();
      const nowruzDate = new Date(Date.UTC(gNowruz!.year, gNowruz!.month - 1, gNowruz!.day));
      expect(intlParts(nowruzDate)).toEqual({ year: jy, month: 1, day: 1 });
      expect(gregorianToJalali(nowruzDate)).toEqual({ year: jy, month: 1, day: 1 });

      const lastDay = isJalaliLeapYear(jy) ? 30 : 29;
      const gLast = jalaliToGregorian(jy, 12, lastDay);
      expect(gLast).not.toBeNull();
      const lastDate = new Date(Date.UTC(gLast!.year, gLast!.month - 1, gLast!.day));
      expect(gregorianToJalali(lastDate)).toEqual({ year: jy, month: 12, day: lastDay });
    }
    expect(isJalaliLeapYear(0)).toBe(false);
    expect(isJalaliLeapYear(1403)).toBe(true);
    expect(isJalaliLeapYear(1404)).toBe(false);
    expect(jalaliToGregorian('1403/12/30')).toEqual({ year: 2025, month: 3, day: 20 });
    expect(gregorianToJalali(2025, 3, 21)).toEqual({ year: 1404, month: 1, day: 1 });
  });

  it('transforms Jalali date strings to UTC Date objects', () => {
    const schema = v.pipe(v.string(), toGregorianDate({ locale: 'en' }));
    const parsed = v.parse(schema, '۱۴۰۴/۰۱/۰۱');
    expect(parsed.toISOString()).toBe('2025-03-21T00:00:00.000Z');
    expect(v.safeParse(schema, '1402/12/30').issues?.[0]?.message).toBe('Invalid Date');
    expect(
      v.safeParse(
        v.pipe(
          v.string(),
          toGregorianDate({ message: (issue) => `bad-date:${String(issue.input)}` }),
        ),
        '1402/12/30',
      ).issues?.[0]?.message,
    ).toBe('bad-date:1402/12/30');
  });
});

it('rejects inconsistent separators and preserves the parsed leap year', () => {
  expect(isJalaliDate('1403/12-30')).toBe(false);
  expect(isJalaliDate('1403.12.30')).toBe(true);
  expect(getJalaliDateInfo('1403/13/01')).toMatchObject({ isValid: false, isLeap: true });
});
