import { verifyAndNormalize } from '../shared/normalize.ts';

/** Calendar date parts for a Jalali (Solar Hijri) date. */
export interface JalaliDateParts {
  year: number;
  month: number;
  day: number;
}

/** Calendar date parts for a Gregorian date. */
export interface GregorianDate {
  year: number;
  month: number;
  day: number;
}

/** Options for `isJalaliDate`. */
export interface JalaliDateValidationOptions {
  /** Inclusive lower bound formatted as a Jalali date string (e.g. `'1400/01/01'`). */
  min?: string;
  /** Inclusive upper bound formatted as a Jalali date string (e.g. `'1410/12/29'`). */
  max?: string;
}

export type JalaliDateInfo = {
  year: number;
  month: number;
  day: number;
  isValid: boolean;
  isLeap: boolean;
} | null;

// Borkowski break points for exact Jalali leap-year calculation (years 1..3177).
const JALALI_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394,
  2456, 3178,
] as const;

function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - Math.trunc(a / b) * b;
}

function jalCal(jy: number): { leap: number; gy: number; march: number } | null {
  const minBreak: number = JALALI_BREAKS[0];
  const maxBreak: number = JALALI_BREAKS[JALALI_BREAKS.length - 1]!;
  if (jy < minBreak || jy >= maxBreak) return null;

  const gy = jy + 621;
  let leapJ = -14;
  let jp: number = minBreak;
  let jump = 0;

  for (let i = 1; i < JALALI_BREAKS.length; i++) {
    const jm = JALALI_BREAKS[i]!;
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

function gregorianToJdn(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function jdnToGregorian(jdn: number): GregorianDate {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { year: gy, month: gm, day: gd };
}

function isValidGregorianDate(gy: number, gm: number, gd: number): boolean {
  if (!Number.isInteger(gy) || !Number.isInteger(gm) || !Number.isInteger(gd)) return false;
  if (gm < 1 || gm > 12 || gd < 1) return false;
  const daysInMonth =
    gm === 2
      ? (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0
        ? 29
        : 28
      : [4, 6, 9, 11].includes(gm)
        ? 30
        : 31;
  return gd <= daysInMonth;
}

/** Determine whether a Jalali year (1–3177) is a leap year using Borkowski's algorithm. */
export function isJalaliLeapYear(year: number): boolean {
  if (!Number.isInteger(year) || year < 1 || year > 3177) return false;
  const cal = jalCal(year);
  return cal !== null && cal.leap === 0;
}

function getDaysInJalaliMonth(year: number, month: number): number {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return isJalaliLeapYear(year) ? 30 : 29;
}

function compareJalali(a: JalaliDateParts, b: JalaliDateParts): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

/** Parse a Jalali date string and return its parts, leap-year flag, and validity. */
export function getJalaliDateInfo(date: string): JalaliDateInfo {
  const normalized = verifyAndNormalize(date);

  const regex = /^(\d{4})([/.-])(\d{1,2})\2(\d{1,2})$/;
  const match = normalized.match(regex);

  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[3]);
  const day = Number(match[4]);
  if (year < 1 || year > 3177) {
    return { year, month, day, isValid: false, isLeap: false };
  }
  const isLeap = isJalaliLeapYear(year);
  if (month < 1 || month > 12) {
    return { year, month, day, isValid: false, isLeap };
  }
  const maxDays = getDaysInJalaliMonth(year, month);

  if (day < 1 || day > maxDays) {
    return { year, month, day, isValid: false, isLeap };
  }

  return { year, month, day, isValid: true, isLeap };
}

/**
 * Evaluate a Jalali date string against format rules and optional inclusive `min`/`max` bounds.
 * Returns `'date'`, `'dateMin'`, `'dateMax'`, or `null` when valid.
 */
export function checkJalaliDate(
  date: string,
  options?: JalaliDateValidationOptions,
): 'date' | 'dateMin' | 'dateMax' | null {
  const info = getJalaliDateInfo(date);
  if (!info || !info.isValid) return 'date';
  if (options?.min !== undefined) {
    const minInfo = getJalaliDateInfo(options.min);
    if (!minInfo || !minInfo.isValid) return 'date';
    if (compareJalali(info, minInfo) < 0) return 'dateMin';
  }
  if (options?.max !== undefined) {
    const maxInfo = getJalaliDateInfo(options.max);
    if (!maxInfo || !maxInfo.isValid) return 'date';
    if (compareJalali(info, maxInfo) > 0) return 'dateMax';
  }
  return null;
}

/** Check whether a string is a valid Jalali (Solar Hijri) date, optionally within `[min, max]`. */
export function isJalaliDate(date: string, options?: JalaliDateValidationOptions): boolean {
  return checkJalaliDate(date, options) === null;
}

/** Convert a Jalali date string or `(year, month, day)` triple to a Gregorian date. */
export function jalaliToGregorian(date: string): GregorianDate | null;
export function jalaliToGregorian(year: number, month: number, day: number): GregorianDate | null;
export function jalaliToGregorian(
  dateOrYear: string | number,
  month?: number,
  day?: number,
): GregorianDate | null {
  let jy: number;
  let jm: number;
  let jd: number;
  if (typeof dateOrYear === 'string') {
    const info = getJalaliDateInfo(dateOrYear);
    if (!info || !info.isValid) return null;
    jy = info.year;
    jm = info.month;
    jd = info.day;
  } else {
    if (month === undefined || day === undefined) return null;
    jy = dateOrYear;
    jm = month;
    jd = day;
    if (!Number.isInteger(jy) || !Number.isInteger(jm) || !Number.isInteger(jd)) return null;
    if (jy < 1 || jy > 3177 || jm < 1 || jm > 12) return null;
    if (jd < 1 || jd > getDaysInJalaliMonth(jy, jm)) return null;
  }

  const cal = jalCal(jy);
  if (!cal) return null;
  const jdn = gregorianToJdn(cal.gy, 3, cal.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  return jdnToGregorian(jdn);
}

/** Convert a UTC `Date` or Gregorian `(year, month, day)` triple to a Jalali date. */
export function gregorianToJalali(date: Date): JalaliDateParts | null;
export function gregorianToJalali(year: number, month: number, day: number): JalaliDateParts | null;
export function gregorianToJalali(
  dateOrYear: Date | number,
  month?: number,
  day?: number,
): JalaliDateParts | null {
  let gy: number;
  let gm: number;
  let gd: number;
  if (dateOrYear instanceof Date) {
    if (Number.isNaN(dateOrYear.getTime())) return null;
    gy = dateOrYear.getUTCFullYear();
    gm = dateOrYear.getUTCMonth() + 1;
    gd = dateOrYear.getUTCDate();
  } else {
    if (month === undefined || day === undefined) return null;
    gy = dateOrYear;
    gm = month;
    gd = day;
    if (!isValidGregorianDate(gy, gm, gd)) return null;
  }

  const jdn = gregorianToJdn(gy, gm, gd);
  let jy = gy - 621;

  if (jy === 3178) {
    const prevCal = jalCal(3177);
    if (!prevCal) return null;
    let k = jdn - gregorianToJdn(prevCal.gy, 3, prevCal.march);
    const maxDays = prevCal.leap === 0 ? 366 : 365;
    if (k < 0 || k >= maxDays) return null;
    if (k <= 185) {
      return { year: 3177, month: 1 + div(k, 31), day: mod(k, 31) + 1 };
    }
    k -= 186;
    return { year: 3177, month: 7 + div(k, 30), day: mod(k, 30) + 1 };
  }

  if (jy < 1 || jy > 3177) return null;
  const cal = jalCal(jy);
  if (!cal) return null;

  const jdn1f = gregorianToJdn(cal.gy, 3, cal.march);
  let k = jdn - jdn1f;

  if (k >= 0) {
    if (k <= 185) {
      return { year: jy, month: 1 + div(k, 31), day: mod(k, 31) + 1 };
    }
    k -= 186;
    return { year: jy, month: 7 + div(k, 30), day: mod(k, 30) + 1 };
  }

  jy -= 1;
  if (jy < 1) return null;
  k += 179;
  if (cal.leap === 1) k += 1;
  const prevCal = jalCal(jy);
  if (prevCal && prevCal.leap === 0 && cal.leap !== 1) {
    // Fallback for break boundaries where leap status differs
    k = jdn - gregorianToJdn(prevCal.gy, 3, prevCal.march);
    if (k <= 185) {
      return { year: jy, month: 1 + div(k, 31), day: mod(k, 31) + 1 };
    }
    k -= 186;
    return { year: jy, month: 7 + div(k, 30), day: mod(k, 30) + 1 };
  }
  return { year: jy, month: 7 + div(k, 30), day: mod(k, 30) + 1 };
}
