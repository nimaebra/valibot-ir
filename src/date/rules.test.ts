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
    expect(isJalaliDate('1402.01.01')).toBe(true);
    expect(isJalaliDate('1402/6/31')).toBe(true);
    expect(isJalaliDate('1402/1/5')).toBe(true);
    expect(isJalaliDate('1399/12/30')).toBe(true);
    expect(isJalaliDate('0001/01/01')).toBe(true);
    expect(isJalaliDate('3177/12/29')).toBe(true);
  });

  it('should reject invalid dates including out-of-range years and months', () => {
    expect(isJalaliDate('0000/01/01')).toBe(false);
    expect(isJalaliDate('3178/01/01')).toBe(false);
    expect(isJalaliDate('1402/00/01')).toBe(false);
    expect(isJalaliDate('1402/13/01')).toBe(false);
    expect(isJalaliDate('1402/01/00')).toBe(false);
    expect(isJalaliDate('1402/01/32')).toBe(false);
    expect(isJalaliDate('1402/12/30')).toBe(false);
    expect(isJalaliDate('1402/07/31')).toBe(false);
    expect(isJalaliDate('invalid-text')).toBe(false);
    expect(getJalaliDateInfo('0000/01/01')).toMatchObject({ isValid: false, isLeap: false });
    expect(getJalaliDateInfo('3178/01/01')).toMatchObject({ isValid: false, isLeap: false });
  });

  it('should support inclusive min and max bounds with distinct errors', () => {
    const schema = vJalaliDate({ min: '1400/01/01', max: '1405/12/29', locale: 'en' });
    expect(v.is(schema, '1400/01/01')).toBe(true);
    expect(v.is(schema, '1405/12/29')).toBe(true);
    expect(v.is(schema, '۱۴۰۳-۰۵-۱۰')).toBe(true);
    expect(v.safeParse(schema, '1399/12/30').issues?.[0]?.message).toBe(
      'Date is before the minimum allowed date',
    );
    expect(v.safeParse(schema, '1406/01/01').issues?.[0]?.message).toBe(
      'Date is after the maximum allowed date',
    );
    expect(v.safeParse(schema, 'bad').issues?.[0]?.message).toBe('Invalid Date');
    expect(v.safeParse(schema, 14030101).success).toBe(false);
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

    // Equal min and max allows only that day; inverted min > max fails everything
    expect(isJalaliDate('1403/01/01', { min: '1403-01-01', max: '۱۴۰۳.۰۱.۰۱' })).toBe(true);
    expect(isJalaliDate('1403/01/02', { min: '1403/01/01', max: '1403/01/01' })).toBe(false);
    expect(isJalaliDate('1403/01/05', { min: '1403/01/10', max: '1403/01/01' })).toBe(false);
    // Invalid min/max fails closed
    expect(isJalaliDate('1403/01/01', { min: 'bad' })).toBe(false);
    expect(isJalaliDate('1403/01/01', { max: '1402/12/30' })).toBe(false);
  });

  it('should check leap-year boundaries', () => {
    expect(isJalaliLeapYear(0)).toBe(false);
    expect(isJalaliLeapYear(-1)).toBe(false);
    expect(isJalaliLeapYear(3178)).toBe(false);
    expect(isJalaliLeapYear(1403.5)).toBe(false);
    expect(isJalaliLeapYear(Number.NaN)).toBe(false);
    expect(isJalaliLeapYear(Number.POSITIVE_INFINITY)).toBe(false);
    expect(isJalaliLeapYear(1403)).toBe(true);
    expect(isJalaliLeapYear(1404)).toBe(false);
    expect(isJalaliLeapYear(1399)).toBe(true);
    expect(isJalaliLeapYear(1408)).toBe(true);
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

  it('round-trips Jalali and Gregorian dates across ALL years 1..3177', () => {
    for (let jy = 1; jy <= 3177; jy++) {
      const days12 = isJalaliLeapYear(jy) ? 30 : 29;
      for (const [m, d] of [
        [1, 1],
        [6, 31],
        [7, 1],
        [12, days12],
      ] as const) {
        const g = jalaliToGregorian(jy, m, d);
        expect(g).not.toBeNull();
        expect(gregorianToJalali(g!.year, g!.month, g!.day)).toEqual({
          year: jy,
          month: m,
          day: d,
        });
      }
    }
    expect(jalaliToGregorian(3177, 12, 29)).toEqual({ year: 3799, month: 3, day: 19 });
    expect(gregorianToJalali(3799, 3, 19)).toEqual({ year: 3177, month: 12, day: 29 });
    expect(gregorianToJalali(622, 3, 22)).toEqual({ year: 1, month: 1, day: 1 });
  });

  it('returns null for out-of-range and invalid conversion inputs', () => {
    expect(gregorianToJalali(622, 3, 21)).toBeNull();
    expect(gregorianToJalali(600, 1, 1)).toBeNull();
    expect(gregorianToJalali(3799, 3, 20)).toBeNull();
    expect(gregorianToJalali(4000, 1, 1)).toBeNull();
    expect(gregorianToJalali(2023, 2, 29)).toBeNull();
    expect(gregorianToJalali(2024, 2, 29)).toEqual({ year: 1402, month: 12, day: 10 });
    expect(gregorianToJalali(2024, 13, 1)).toBeNull();
    expect(gregorianToJalali(Number.NaN, 1, 1)).toBeNull();
    expect(gregorianToJalali(new Date('invalid'))).toBeNull();

    expect(jalaliToGregorian('bad')).toBeNull();
    expect(jalaliToGregorian(0, 1, 1)).toBeNull();
    expect(jalaliToGregorian(3178, 1, 1)).toBeNull();
    expect(jalaliToGregorian(1403, 13, 1)).toBeNull();
    expect(jalaliToGregorian(1402, 12, 30)).toBeNull();
    expect(jalaliToGregorian(1403.5, 1, 1)).toBeNull();
    expect(jalaliToGregorian(1403, 1, 0)).toBeNull();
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
