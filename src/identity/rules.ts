import { verifyAndNormalize } from '../shared/normalize.ts';
import { NATIONAL_CODE_CITIES } from './nationalCodeCities.ts';

/** Metadata resolved from the 3-digit issuing-office prefix of a national code. */
export type NationalCodeInfo = {
  province: string;
  city: string;
  prefix: string;
} | null;

/** Check whether a string is a valid 10-digit Iranian national code (Melli code). */
export function isMelliCode(code: string): boolean {
  const normalized = verifyAndNormalize(code);
  if (!/^\d{10}$/.test(normalized)) return false;
  if (/^(\d)\1+$/.test(normalized)) return false;
  const check = Number(normalized.charAt(9));
  const sum =
    normalized
      .substring(0, 9)
      .split('')
      .reduce((acc, x, i) => acc + parseInt(x) * (10 - i), 0) % 11;
  return sum < 2 ? check === sum : check === 11 - sum;
}

/**
 * Look up the issuing province and city from the first 3 digits of a 10-digit national code.
 * Validate with `isMelliCode` / `isNationalCode` before relying on metadata.
 */
export function getNationalCodeInfo(code: string): NationalCodeInfo {
  const normalized = verifyAndNormalize(code);
  if (!/^\d{10}$/.test(normalized)) return null;
  const prefix = normalized.slice(0, 3);
  const entry = NATIONAL_CODE_CITIES[prefix];
  return entry ? { ...entry, prefix } : null;
}

/** Check whether a string is a valid 11-digit Iranian legal entity ID (Shenase Melli). */
export function isShenaseMelli(code: string): boolean {
  const normalized = verifyAndNormalize(code);
  if (!/^\d{11}$/.test(normalized)) return false;
  if (/^(\d)\1+$/.test(normalized)) return false;
  if (/^0{6,}/.test(normalized)) return false;
  const tenth = Number(normalized.charAt(9));
  const inputCheck = Number(normalized.charAt(10));
  const coefficients = [29, 27, 23, 19, 17, 29, 27, 23, 19, 17];
  let sum = 0;
  for (const [i, weight] of coefficients.entries()) {
    const digit = Number(normalized.charAt(i));
    sum += (digit + tenth + 2) * weight;
  }
  const remainder = sum % 11;
  const calculatedCheck = remainder === 10 ? 0 : remainder;
  return calculatedCheck === inputCheck;
}

/** Check whether a string matches the Iranian passport number format (format-only). */
export function isPassport(code: string): boolean {
  const normalized = verifyAndNormalize(code);
  return /^[A-Za-z][0-9]{8,9}$/.test(normalized);
}
