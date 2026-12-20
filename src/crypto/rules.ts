import { toEnglishDigits } from '../shared/normalize.ts';
import { decodeChecked, verifyEip55Checksum, verifyBtcSegwit } from './checks.ts';

export type CryptoInfo = {
  ticker: 'TRX' | 'ETH' | 'BTC' | 'UNKNOWN';
  network: 'TRC20' | 'ERC20' | 'BITCOIN' | 'UNKNOWN';
  isValid: boolean;
  warning?: string;
} | null;

export function getCryptoInfo(input: string): CryptoInfo {
  if (!input || typeof input !== 'string') return null;
  const address = toEnglishDigits(input);

  if (address.startsWith('T') && address.length === 34) {
    const decoded = decodeChecked(address);
    if (decoded && decoded.length === 21 && decoded[0] === 0x41) {
      return { ticker: 'TRX', network: 'TRC20', isValid: true };
    }
  }

  if (address.startsWith('0x') && address.length === 42) {
    if (/^0x[0-9a-fA-F]{40}$/.test(address)) {
      const isLowercase = /^0x[0-9a-f]{40}$/.test(address);
      const isUppercase = /^0x[0-9A-F]{40}$/.test(address);
      if (isLowercase || isUppercase) {
        return {
          ticker: 'ETH',
          network: 'ERC20',
          isValid: true,
        };
      }
      if (verifyEip55Checksum(address)) {
        return {
          ticker: 'ETH',
          network: 'ERC20',
          isValid: true,
          warning: 'Checksummed',
        };
      }
      return { ticker: 'UNKNOWN', network: 'UNKNOWN', isValid: false };
    }
  }

  if (/^(1|3)[a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(address)) {
    const decoded = decodeChecked(address);
    if (
      decoded &&
      decoded.length === 21 &&
      ((address.startsWith('1') && decoded[0] === 0x00) ||
        (address.startsWith('3') && decoded[0] === 0x05))
    ) {
      return { ticker: 'BTC', network: 'BITCOIN', isValid: true };
    }
  }

  if (verifyBtcSegwit(address)) {
    return { ticker: 'BTC', network: 'BITCOIN', isValid: true };
  }

  return { ticker: 'UNKNOWN', network: 'UNKNOWN', isValid: false };
}

export function isCryptoAddress(address: string, ticker?: 'TRX' | 'ETH' | 'BTC'): boolean {
  const info = getCryptoInfo(address);
  if (!info || !info.isValid) return false;
  if (ticker && info.ticker !== ticker) return false;
  return true;
}
