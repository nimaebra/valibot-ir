import { describe, it, expect } from 'vitest';
import { isCryptoAddress, getCryptoInfo } from './rules.ts';
import { cryptoAddress, vCryptoAddress } from './actions.ts';
import { pipe, safeParse, string } from 'valibot';

describe('Crypto Validations', () => {
  it('should validate TRC20 (Tron) addresses correctly', () => {
    const validTrx = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';
    expect(isCryptoAddress(validTrx)).toBe(true);
    expect(isCryptoAddress(validTrx, 'TRX')).toBe(true);
    expect(isCryptoAddress(validTrx, 'ETH')).toBe(false);

    const info = getCryptoInfo(validTrx);
    expect(info?.ticker).toBe('TRX');
    expect(info?.network).toBe('TRC20');
    expect(info?.isValid).toBe(true);

    const invalidTrx = 'TR7NHqjeKQaGTCi8q8ZY4pL8otSzgjLj6t';
    expect(isCryptoAddress(invalidTrx)).toBe(false);
    expect(isCryptoAddress(invalidTrx, 'TRX')).toBe(false);
    expect(getCryptoInfo(invalidTrx)?.isValid).toBe(false);

    expect(isCryptoAddress('TR۷NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', 'TRX')).toBe(true);
    expect(isCryptoAddress('TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6', 'TRX')).toBe(false); // 33 chars
    expect(isCryptoAddress('TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t0', 'TRX')).toBe(false); // 35 chars
    expect(isCryptoAddress('T000000000000000000000000000000000', 'TRX')).toBe(false); // non-base58
  });

  it('should validate ERC20 (Ethereum) addresses correctly', () => {
    const validChecksumEth = '0xdAC17F958D2ee523a2206206994597C13D831ec7';
    expect(isCryptoAddress(validChecksumEth)).toBe(true);
    expect(isCryptoAddress(validChecksumEth, 'ETH')).toBe(true);
    const checksumInfo = getCryptoInfo(validChecksumEth);
    expect(checksumInfo?.ticker).toBe('ETH');
    expect(checksumInfo?.network).toBe('ERC20');
    expect(checksumInfo?.isValid).toBe(true);
    expect(checksumInfo?.warning).toBe('Checksummed');

    const validMixedCaseEth = '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed';
    expect(isCryptoAddress(validMixedCaseEth)).toBe(true);
    expect(isCryptoAddress(validMixedCaseEth, 'ETH')).toBe(true);
    const mixedInfo = getCryptoInfo(validMixedCaseEth);
    expect(mixedInfo?.isValid).toBe(true);
    expect(mixedInfo?.warning).toBe('Checksummed');

    const validLowerEth = '0xdac17f958d2ee523a2206206994597c13d831ec7';
    expect(isCryptoAddress(validLowerEth)).toBe(true);
    expect(isCryptoAddress(validLowerEth, 'ETH')).toBe(true);
    const lowerInfo = getCryptoInfo(validLowerEth);
    expect(lowerInfo?.isValid).toBe(true);
    expect(lowerInfo?.warning).toBeUndefined();

    const validUpperEth = '0xDAC17F958D2EE523A2206206994597C13D831EC7';
    expect(isCryptoAddress(validUpperEth)).toBe(true);
    expect(isCryptoAddress(validUpperEth, 'ETH')).toBe(true);
    const upperInfo = getCryptoInfo(validUpperEth);
    expect(upperInfo?.isValid).toBe(true);
    expect(upperInfo?.warning).toBeUndefined();

    const invalidMixedCaseEth = '0x5aaeb6053F3E94C9b9A09f33669435E7Ef1BeAed';
    expect(isCryptoAddress(invalidMixedCaseEth)).toBe(false);
    expect(isCryptoAddress(invalidMixedCaseEth, 'ETH')).toBe(false);
    expect(getCryptoInfo(invalidMixedCaseEth)?.isValid).toBe(false);

    expect(isCryptoAddress('0x0000000000000000000000000000000000000000', 'ETH')).toBe(true);
    expect(isCryptoAddress('0X0000000000000000000000000000000000000000', 'ETH')).toBe(false);
    expect(isCryptoAddress('0x000000000000000000000000000000000000000', 'ETH')).toBe(false);
    expect(isCryptoAddress('0x00000000000000000000000000000000000000000', 'ETH')).toBe(false);
    expect(isCryptoAddress('0xzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', 'ETH')).toBe(false);
    expect(isCryptoAddress('0x000000000000000000000000000000000000000۰', 'ETH')).toBe(true);
  });

  it('should validate Bitcoin addresses correctly', () => {
    const validBtcLegacy = '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa';
    const validBtcSegwit = '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy';
    const validBtcP2wpkh = 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh';
    const validBtcTaproot = 'bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0';
    const validBtcP2wsh = 'bc1qrp33g0q5c5txsprsjtd8d7kuyxjsgn3da5etc43ezgdqupqlzc3srrjwz9';

    expect(isCryptoAddress(validBtcLegacy)).toBe(true);
    expect(isCryptoAddress(validBtcSegwit)).toBe(true);
    expect(isCryptoAddress(validBtcP2wpkh)).toBe(true);
    expect(isCryptoAddress(validBtcTaproot)).toBe(true);
    expect(isCryptoAddress(validBtcP2wsh)).toBe(true);

    expect(isCryptoAddress(validBtcLegacy, 'BTC')).toBe(true);
    expect(isCryptoAddress(validBtcTaproot, 'BTC')).toBe(true);
    expect(isCryptoAddress(validBtcP2wsh, 'BTC')).toBe(true);

    const legacyInfo = getCryptoInfo(validBtcLegacy);
    expect(legacyInfo?.ticker).toBe('BTC');
    expect(legacyInfo?.network).toBe('BITCOIN');
    expect(legacyInfo?.isValid).toBe(true);

    const taprootInfo = getCryptoInfo(validBtcTaproot);
    expect(taprootInfo?.ticker).toBe('BTC');
    expect(taprootInfo?.network).toBe('BITCOIN');
    expect(taprootInfo?.isValid).toBe(true);

    const p2wshInfo = getCryptoInfo(validBtcP2wsh);
    expect(p2wshInfo?.ticker).toBe('BTC');
    expect(p2wshInfo?.network).toBe('BITCOIN');
    expect(p2wshInfo?.isValid).toBe(true);

    const invalidLegacyBtc = '1A1zP1eP5Qaefi2DMPTfTL5SLmv7DivfNa';
    expect(isCryptoAddress(invalidLegacyBtc)).toBe(false);
    expect(isCryptoAddress(invalidLegacyBtc, 'BTC')).toBe(false);
    expect(getCryptoInfo(invalidLegacyBtc)?.isValid).toBe(false);

    const invalidBech32Btc = 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wla';
    expect(isCryptoAddress(invalidBech32Btc)).toBe(false);
    expect(isCryptoAddress(invalidBech32Btc, 'BTC')).toBe(false);
    expect(getCryptoInfo(invalidBech32Btc)?.isValid).toBe(false);

    const invalidCharsetBech32 = 'bc1' + 'o'.repeat(39);
    expect(isCryptoAddress(invalidCharsetBech32)).toBe(false);
    expect(isCryptoAddress(invalidCharsetBech32, 'BTC')).toBe(false);
    expect(getCryptoInfo(invalidCharsetBech32)?.isValid).toBe(false);

    const invalidLength39 = 'bc1' + 'q'.repeat(36);
    const invalidLength40 = 'bc1' + 'q'.repeat(37);
    const invalidLength41 = 'bc1' + 'q'.repeat(38);
    expect(isCryptoAddress(invalidLength39)).toBe(false);
    expect(isCryptoAddress(invalidLength40)).toBe(false);
    expect(isCryptoAddress(invalidLength41)).toBe(false);

    // Uppercase bech32 is valid; mixed-case is invalid per BIP-173
    expect(isCryptoAddress('BC1QXY2KGDYGJRSQTZQ2N0YRF2493P83KKFJHX0WLH', 'BTC')).toBe(true);
    expect(isCryptoAddress('Bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', 'BTC')).toBe(false);
    expect(isCryptoAddress('bc1' + 'q'.repeat(90), 'BTC')).toBe(false); // > 90 chars
    expect(isCryptoAddress('3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLz', 'BTC')).toBe(false); // bad P2SH
    expect(isCryptoAddress('1111111111111111111114oLvT2', 'BTC')).toBe(true); // valid zero hash160
  });

  it('should reject invalid addresses', () => {
    expect(isCryptoAddress('InvalidAddress123')).toBe(false);
    expect(isCryptoAddress('T123456')).toBe(false);
    expect(isCryptoAddress('0x123')).toBe(false);
    expect(isCryptoAddress('')).toBe(false);
    expect(getCryptoInfo('')).toBeNull();
  });

  it('should work with vCryptoAddress schema validator', () => {
    const generalSchema = vCryptoAddress();
    const trxSchema = vCryptoAddress({ ticker: 'TRX' });
    const ethSchema = vCryptoAddress({ ticker: 'ETH' });
    const btcSchema = vCryptoAddress({ ticker: 'BTC' });

    const validTrx = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';
    const invalidTrx = 'TR7NHqjeKQaGTCi8q8ZY4pL8otSzgjLj6t';
    const validEth = '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed';
    const invalidEth = '0x5aaeb6053F3E94C9b9A09f33669435E7Ef1BeAed';
    const validBtc = 'bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0';
    const invalidBtc = 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wla';

    expect(safeParse(generalSchema, validTrx).success).toBe(true);
    expect(safeParse(generalSchema, validEth).success).toBe(true);
    expect(safeParse(generalSchema, validBtc).success).toBe(true);
    expect(safeParse(generalSchema, invalidTrx).success).toBe(false);
    expect(safeParse(generalSchema, invalidEth).success).toBe(false);
    expect(safeParse(generalSchema, invalidBtc).success).toBe(false);

    expect(safeParse(trxSchema, validTrx).success).toBe(true);
    expect(safeParse(trxSchema, validEth).success).toBe(false);
    expect(safeParse(trxSchema, invalidTrx).success).toBe(false);

    expect(safeParse(ethSchema, validEth).success).toBe(true);
    expect(safeParse(ethSchema, validBtc).success).toBe(false);
    expect(safeParse(ethSchema, invalidEth).success).toBe(false);

    expect(safeParse(btcSchema, validBtc).success).toBe(true);
    expect(safeParse(btcSchema, validTrx).success).toBe(false);
    expect(safeParse(btcSchema, invalidBtc).success).toBe(false);

    expect(
      safeParse(pipe(string(), cryptoAddress({ ticker: 'ETH', locale: 'en' })), validTrx)
        .issues?.[0]?.message,
    ).toBe('Invalid Wallet address');
    expect(
      safeParse(pipe(string(), cryptoAddress({ message: 'bad-wallet' })), 'nope').issues?.[0]
        ?.message,
    ).toBe('bad-wallet');
  });
});
