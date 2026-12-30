import { BANKS_CDN, BANKS, SHEBA_CODES } from './data.ts';
import { verifyAndNormalize } from '../shared/normalize.ts';

export type BankInfo = {
  name: string;
  label: string;
  color: string;
  logo: string;
  formatted: string;
} | null;

/** Options for `maskCardNumber`. */
export interface MaskCardOptions {
  /** Mask character used for hidden digits (`'*'` by default). */
  maskChar?: string;
  /** Group separator between 4-character blocks (`'-'` by default). */
  separator?: string;
  /** Leading visible digits (`6` by default). */
  visibleStart?: number;
  /** Trailing visible digits (`4` by default). */
  visibleEnd?: number;
}

/** Options for `formatSheba`. */
export interface FormatShebaOptions {
  /** Group separator between 4-character IBAN blocks (`' '` by default). */
  separator?: string;
}

/** Options for `isSayadId`, `sayadId`, and `vSayadId`. */
export interface SayadIdValidationOptions {
  /** Allow spaces and hyphens between digits (`false` by default). */
  allowSeparators?: boolean;
}

/** Look up bank metadata by the first six digits of a card number (BIN). */
export function getBankInfo(cardNumber: string): BankInfo {
  const normalized = verifyAndNormalize(cardNumber).replace(/[-\s]/g, '');

  if (/^\d{6,16}$/.test(normalized)) {
    const bin = Number(normalized.substring(0, 6));
    if (!Object.hasOwn(BANKS, bin)) return null;
    const banks: Readonly<Record<number, Omit<NonNullable<BankInfo>, 'formatted'>>> = BANKS;
    const bank = banks[bin];
    if (bank) {
      return {
        ...bank,
        logo: bank.logo ? BANKS_CDN + '/' + bank.logo : '',
        formatted: normalized.replace(/(\d{4})(?=\d)/g, '$1-'),
      };
    }
  }
  return null;
}

/** Check a 16-digit Iranian bank card number using the Luhn checksum. */
export function isCardNumber(code: string): boolean {
  const normalized = verifyAndNormalize(code).replace(/[-\s]/g, '');
  if (!/^\d{16}$/.test(normalized)) return false;
  if (/^0+$/.test(normalized)) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = normalized.length - 1; i >= 0; i--) {
    let digit = Number(normalized.charAt(i));
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

/** Format a card number into 4-digit groups with the given separator (default `'-'`). */
export function formatCardNumber(card: string, separator = '-'): string {
  const normalized = verifyAndNormalize(card).replace(/[-\s]/g, '');
  if (!/^\d+$/.test(normalized)) return normalized;
  return normalized.replace(/(\d{4})(?=\d)/g, (_, group: string) => group + separator);
}

/** Mask middle digits of a card number and format it in 4-character groups. */
export function maskCardNumber(
  card: string,
  { maskChar = '*', separator = '-', visibleStart = 6, visibleEnd = 4 }: MaskCardOptions = {},
): string {
  const normalized = verifyAndNormalize(card).replace(/[-\s]/g, '');
  if (!/^\d+$/.test(normalized)) return normalized;
  const safeStart = Number.isFinite(visibleStart) ? Math.trunc(visibleStart) : 6;
  const safeEnd = Number.isFinite(visibleEnd) ? Math.trunc(visibleEnd) : 4;
  const start = Math.max(0, Math.min(safeStart, normalized.length));
  const end = Math.max(0, Math.min(safeEnd, normalized.length - start));
  const maskedLen = Math.max(0, normalized.length - start - end);
  const masked =
    normalized.slice(0, start) +
    maskChar.repeat(maskedLen) +
    (end > 0 ? normalized.slice(-end) : '');
  return masked.replace(/(.{4})(?=.)/gu, (_, group: string) => group + separator);
}

/** Check an Iranian Sheba (IBAN) using ISO 13616 mod-97 validation. */
export function isSheba(code: string): boolean {
  const normalized = verifyAndNormalize(code);
  const iban = normalized.toUpperCase().replace(/[-\s]/g, '');
  if (!/^IR\d{24}$/.test(iban)) return false;
  const checkDigits = Number(iban.slice(2, 4));
  if (checkDigits < 2 || checkDigits > 98) return false;
  // I and R expand to 18 and 27 in the IBAN checksum.
  return BigInt(iban.slice(4) + '1827' + iban.slice(2, 4)) % 97n === 1n;
}

/** Format an Iranian Sheba (IBAN) into 4-character uppercase groups. */
export function formatSheba(sheba: string, { separator = ' ' }: FormatShebaOptions = {}): string {
  const normalized = verifyAndNormalize(sheba).replace(/[-\s]/g, '').toUpperCase();
  if (!normalized) return '';
  return normalized.replace(/(.{4})(?=.)/g, (_, group: string) => group + separator);
}

/** Look up bank metadata from a full or partial Iranian Sheba (IBAN) string. */
export function getBankFromSheba(sheba: string): BankInfo {
  const normalizedSheba = verifyAndNormalize(sheba).replace(/[-\s]/g, '').toUpperCase();
  if (!/^IR\d{5,24}$/.test(normalizedSheba)) return null;

  const bankCode = normalizedSheba.substring(4, 7);
  if (!Object.hasOwn(SHEBA_CODES, bankCode)) return null;

  const codes: Readonly<Record<string, string>> = SHEBA_CODES;
  const bin = codes[bankCode];
  const bank = bin ? getBankInfo(bin) : null;
  return bank ? { ...bank, formatted: normalizedSheba } : null;
}

export type FinancialInfo = {
  type: 'card' | 'sheba' | 'unknown';
  value: string;
  isValid: boolean;
  bank: BankInfo;
} | null;

/** Detect whether an input is a card or Sheba and return validity and bank metadata. */
export function getFinancialInfo(value: string): FinancialInfo {
  const normalized = verifyAndNormalize(value).replace(/[-\s]/g, '');

  if (normalized.toUpperCase().startsWith('IR')) {
    const isValid = isSheba(normalized);
    const bank = getBankFromSheba(normalized);
    return {
      type: 'sheba',
      value: normalized.toUpperCase(),
      isValid,
      bank,
    };
  }

  if (/^\d{6,16}$/.test(normalized)) {
    const isValid = isCardNumber(normalized);
    const bank = getBankInfo(normalized);

    return {
      type: 'card',
      value: normalized,
      isValid,
      bank,
    };
  }

  return { type: 'unknown', value: normalized, isValid: false, bank: null };
}

/** Check whether an input is either a valid Iranian bank card or Sheba (IBAN). */
export function isFinancialValue(value: string): boolean {
  return isCardNumber(value) || isSheba(value);
}

/**
 * Check whether a string matches the 16-digit Iranian Sayad cheque ID format (format-only).
 * Rejects all-identical digit strings.
 */
export function isSayadId(
  code: string,
  { allowSeparators = false }: SayadIdValidationOptions = {},
): boolean {
  const normalized = verifyAndNormalize(code);
  const cleaned = allowSeparators ? normalized.replace(/[ -]/g, '') : normalized;
  if (!/^\d{16}$/.test(cleaned)) return false;
  return !/^(\d)\1+$/.test(cleaned);
}
