import { OPERATORS_CDN, MOBILE_OPERATORS } from './data.ts';
import { LANDLINE_PREFIXES } from './landlinePrefixes.ts';
import { verifyAndNormalize } from '../shared/normalize.ts';
import { POSTAL_CODE_PREFIXES } from './postalCodePrefixes.ts';

const MOBILE_STRICT_RE = /^09\d{9}$/;
const MOBILE_SHORT_RE = /^9\d{9}$/;
const MOBILE_OPTIONAL_RE = /^(?:0|\+98|0098)?9\d{9}$/;

const POSTAL_LOOSE_RE = /^[1-9]\d{9}$/;
const POSTAL_STRICT_RE = /^[13-9]{4}[1346-9][013-9]{5}$/;
const POSTAL_HYPHEN_RE = /^(\d{5})-(\d{5})$/;

export type OperatorInfo = {
  name: string;
  label: string;
  logo: string;
} | null;

export type PostalCodeInfo = {
  province: {
    name: string;
    slug: string;
  };
  city: {
    name_fa: string;
    name_en: string;
  };
} | null;

export type LandlineInfo = {
  province: string;
  city: string;
  province_fa: string;
  city_fa: string;
} | null;

/** Options for `isIranianMobile`, `mobile`, and `vMobile`. */
export interface MobileValidationOptions {
  /** Require `09...` (`true`), require 10-digit `9...` (`false`), or accept `0`/`+98`/`0098`/none (`'optional'`). */
  strictZero?: boolean | 'optional';
  /** Allow spaces and hyphens inside the number (`false` by default). */
  allowSeparators?: boolean;
}

/** Options for `isPostalCode`, `postalCode`, and `vPostalCode`. */
export interface PostalCodeValidationOptions {
  /** Apply stricter Iran Post digit rules (`false` by default). */
  strict?: boolean;
  /** Allow a single hyphen between the two 5-digit halves (`false` by default). */
  allowHyphen?: boolean;
}

/** Options for `isLandline`, `landline`, and `vLandline`. */
export interface LandlineValidationOptions {
  /** Accept `+98` and `0098` country prefixes in addition to leading `0` (`false` by default). */
  allowInternational?: boolean;
  /** Allow spaces and hyphens inside the number (`false` by default). */
  allowSeparators?: boolean;
}

/** Options for `isTrackingCode`, `trackingCode`, and `vTrackingCode`. */
export interface TrackingCodeValidationOptions {
  /** Allow spaces and hyphens between digits (`false` by default). */
  allowSeparators?: boolean;
}

/** Look up mobile operator metadata by the number prefix (cannot confirm MNP carrier). */
export function getMobileOperator(mobile: string): OperatorInfo {
  const normalized = verifyAndNormalize(mobile).replace(/[ -]/g, '');
  let prefix = '';
  if (normalized.startsWith('09')) {
    prefix = normalized.substring(0, 4);
  } else if (normalized.startsWith('9')) {
    prefix = '0' + normalized.substring(0, 3);
  } else if (normalized.startsWith('+98')) {
    prefix = '0' + normalized.substring(3, 6);
  } else if (normalized.startsWith('0098')) {
    prefix = '0' + normalized.substring(4, 7);
  }
  if (prefix.length !== 4) return null;
  for (const [key, op] of Object.entries(MOBILE_OPERATORS)) {
    if (op.prefixes.some((p) => p === prefix)) {
      return {
        name: key,
        label: op.label,
        logo: op.logo ? OPERATORS_CDN + '/' + op.logo : '',
      };
    }
  }
  return null;
}

/** Look up province and city metadata from the first 5 digits of an Iranian postal code. */
export function getPostalCodeInfo(code: string): PostalCodeInfo {
  const normalized = verifyAndNormalize(code).replace(POSTAL_HYPHEN_RE, '$1$2');
  if (!POSTAL_LOOSE_RE.test(normalized)) return null;

  const codePrefix = parseInt(normalized.substring(0, 5), 10);
  const data = POSTAL_CODE_PREFIXES[0].data;

  let bestMatch: {
    provinceName: string;
    provinceSlug: string;
    city: { name_fa: string; name_en: string; range: string };
    rangeSize: number;
  } | null = null;

  for (const [provKey, provData] of Object.entries(data)) {
    for (const city of provData.cities) {
      const [min, max] = city.range.split('-').map(Number);
      if (min === undefined || max === undefined) continue;

      if (codePrefix >= min && codePrefix <= max) {
        const rangeSize = max - min;

        if (!bestMatch || rangeSize < bestMatch.rangeSize) {
          bestMatch = {
            provinceName: provData.province_name_fa,
            provinceSlug: provKey,
            city: city,
            rangeSize: rangeSize,
          };
        }
      }
    }
  }

  if (bestMatch) {
    return {
      province: {
        name: bestMatch.provinceName,
        slug: bestMatch.provinceSlug,
      },
      city: {
        name_fa: bestMatch.city.name_fa,
        name_en: bestMatch.city.name_en,
      },
    };
  }

  return null;
}

/** Look up province and city metadata by Iranian landline area code. */
export function getLandlineInfo(number: string): LandlineInfo {
  const normalized = verifyAndNormalize(number).replace(/[ -]/g, '');

  let prefix = '';
  if (normalized.startsWith('0098')) {
    prefix = '0' + normalized.substring(4, 6);
  } else if (normalized.startsWith('0')) {
    prefix = normalized.substring(0, 3);
  } else if (/^\d{10}$/.test(normalized)) {
    prefix = '0' + normalized.substring(0, 2);
  } else if (normalized.startsWith('+98')) {
    prefix = '0' + normalized.substring(3, 5);
  }

  if (!Object.hasOwn(LANDLINE_PREFIXES, prefix)) return null;
  const locations: Readonly<Record<string, LandlineInfo>> = LANDLINE_PREFIXES;
  const location = locations[prefix];
  return location ? { ...location } : null;
}

/** Check whether a string matches an Iranian mobile phone number format. */
export function isIranianMobile(
  mobile: string,
  { strictZero = 'optional', allowSeparators = false }: MobileValidationOptions = {},
): boolean {
  const normalized = verifyAndNormalize(mobile);
  const cleaned = allowSeparators ? normalized.replace(/[ -]/g, '') : normalized;
  if (strictZero === true) return MOBILE_STRICT_RE.test(cleaned);
  if (strictZero === false) return MOBILE_SHORT_RE.test(cleaned);
  return MOBILE_OPTIONAL_RE.test(cleaned);
}

/** Check whether a string is a valid 10-digit Iranian postal code. */
export function isPostalCode(
  code: string,
  { strict = false, allowHyphen = false }: PostalCodeValidationOptions = {},
): boolean {
  const normalized = verifyAndNormalize(code);
  const cleaned = allowHyphen ? normalized.replace(POSTAL_HYPHEN_RE, '$1$2') : normalized;
  if (!strict) return POSTAL_LOOSE_RE.test(cleaned);
  if (!POSTAL_STRICT_RE.test(cleaned)) return false;
  if (/^(\d)\1{3}/.test(cleaned)) return false;
  if (cleaned.endsWith('00000')) return false;
  return true;
}

/** Check whether a string is a valid Iranian landline number with a known area code. */
export function isLandline(
  code: string,
  { allowInternational = false, allowSeparators = false }: LandlineValidationOptions = {},
): boolean {
  const normalized = verifyAndNormalize(code);
  let cleaned = allowSeparators ? normalized.replace(/[ -]/g, '') : normalized;
  if (allowInternational) {
    if (/^\+98\d{10}$/.test(cleaned)) {
      cleaned = '0' + cleaned.slice(3);
    } else if (/^0098\d{10}$/.test(cleaned)) {
      cleaned = '0' + cleaned.slice(4);
    }
  }
  if (!/^0\d{2}\d{8}$/.test(cleaned)) return false;

  const prefix = cleaned.substring(0, 3);
  return Object.hasOwn(LANDLINE_PREFIXES, prefix);
}

/**
 * Check whether a string matches the 24-digit Iran Post tracking code format (format-only).
 * Rejects all-identical digit strings.
 */
export function isTrackingCode(
  code: string,
  { allowSeparators = false }: TrackingCodeValidationOptions = {},
): boolean {
  const normalized = verifyAndNormalize(code);
  const cleaned = allowSeparators ? normalized.replace(/[ -]/g, '') : normalized;
  if (!/^\d{24}$/.test(cleaned)) return false;
  return !/^(\d)\1+$/.test(cleaned);
}
