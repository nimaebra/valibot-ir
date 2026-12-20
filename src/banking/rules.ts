import { BANKS_CDN, BANKS, SHEBA_CODES } from './data.ts';
import { verifyAndNormalize } from '../shared/normalize.ts';

export type BankInfo = {
  name: string;
  label: string;
  color: string;
  logo: string;
  formatted: string;
} | null;

export function getBankInfo(cardNumber: string): BankInfo {
  const normalized = verifyAndNormalize(cardNumber).replace(/[-\s]/g, '');

  if (/^\d{6,16}$/.test(normalized)) {
    const bin = Number(normalized.substring(0, 6));
    const banks: Readonly<Record<number, Omit<NonNullable<BankInfo>, 'formatted'>>> = BANKS;
    const bank = banks[bin];
    if (bank) {
      return {
        ...bank,
        logo: BANKS_CDN + '/' + bank.logo,
        formatted: normalized.replace(/(\d{4})(?=\d)/g, '$1-'),
      };
    }
  }
  return null;
}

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

export function isSheba(code: string): boolean {
  const normalized = verifyAndNormalize(code);
  const iban = normalized.toUpperCase().replace(/[-\s]/g, '');
  if (!/^IR\d{24}$/.test(iban)) return false;
  const checkDigits = Number(iban.slice(2, 4));
  if (checkDigits < 2 || checkDigits > 98) return false;
  // I and R expand to 18 and 27 in the IBAN checksum.
  return BigInt(iban.slice(4) + '1827' + iban.slice(2, 4)) % 97n === 1n;
}

function getBankFromSheba(sheba: string): BankInfo {
  const normalizedSheba = sheba.toUpperCase();
  if (normalizedSheba.length < 7) return null;

  const bankCode = normalizedSheba.substring(4, 7);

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

export function isFinancialValue(value: string): boolean {
  return isCardNumber(value) || isSheba(value);
}
