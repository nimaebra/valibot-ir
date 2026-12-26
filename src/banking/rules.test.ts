import { describe, it, expect } from 'vitest';
import * as v from 'valibot';
import {
  isCardNumber,
  isSheba,
  getBankInfo,
  getBankFromSheba,
  getFinancialInfo,
  formatCardNumber,
  maskCardNumber,
  formatSheba,
  isSayadId,
} from './rules.ts';
import { sayadId, vSayadId } from './actions.ts';

describe('Financial Validations', () => {
  it('should validate Card Number correctly', () => {
    expect(isCardNumber('6274121940067465')).toBe(true);
    expect(isCardNumber('6037991155667781')).toBe(false);
  });

  it('should validate Sheba correctly', () => {
    expect(isSheba('IR330620000000202901868005')).toBe(true);
    expect(isSheba('IR140120000000000000000001')).toBe(false);
  });

  it('should extract Bank Info correctly from Card', () => {
    const bank = getBankInfo('6037991155667788');
    expect(bank?.name).toBe('Melli');
    expect(bank?.color).toBe('#EF3F3E');
    expect(getBankInfo('1234567812345678')).toBeNull();
    expect(getBankInfo('6392170000000000')?.name).toBe('Keshavarzi');
    expect(getBankInfo('6395990000000000')).toMatchObject({ name: 'Ghavamin', logo: '' });
    expect(getBankInfo('6367950000000000')?.name).toBe('Markazi');
    expect(getBankInfo('6279610000000000')?.name).toBe('SanatMadar');
  });

  it('should extract Bank Info directly from Sheba', () => {
    expect(getBankFromSheba('ir38 0570-036181016016016101')?.name).toBe('Pasargad');
    expect(getBankFromSheba('IR100100000000000000000000')?.name).toBe('Markazi');
    expect(getBankFromSheba('IR000520000000000000000000')?.name).toBe('Ghavamin');
    expect(getBankFromSheba('IR000750000000000000000000')?.name).toBe('Melal');
    expect(getBankFromSheba('123456')).toBeNull();
  });

  it('should format and mask cards and Sheba values', () => {
    expect(formatCardNumber('۶۲۷۴ ۱۲۱۹ ۴۰۰۶ ۷۴۶۵')).toBe('6274-1219-4006-7465');
    expect(formatCardNumber('6274121940067465', ' ')).toBe('6274 1219 4006 7465');
    expect(maskCardNumber('6274121940067465')).toBe('6274-12**-****-7465');
    expect(maskCardNumber('6274121940067465', { maskChar: '•', separator: ' ' })).toBe(
      '6274 12•• •••• 7465',
    );
    expect(formatSheba('ir38-0570-036181016016016101')).toBe('IR38 0570 0361 8101 6016 0161 01');
    expect(formatSheba('IR380570036181016016016101', { separator: '-' })).toBe(
      'IR38-0570-0361-8101-6016-0161-01',
    );
  });

  it('should validate Sayad cheque IDs', () => {
    expect(isSayadId('1234567890123456')).toBe(true);
    expect(isSayadId('۱۲۳۴۵۶۷۸۹۰۱۲۳۴۵۶')).toBe(true);
    expect(isSayadId('1111111111111111')).toBe(false);
    expect(isSayadId('1234-5678-9012-3456')).toBe(false);
    expect(isSayadId('1234-5678-9012-3456', { allowSeparators: true })).toBe(true);
    expect(v.parse(vSayadId(), '1234567890123456')).toBe('1234567890123456');
    expect(
      v.parse(v.pipe(v.string(), sayadId({ allowSeparators: true })), '1234 5678 9012 3456'),
    ).toBe('1234 5678 9012 3456');
  });

  it('should detect Card vs Sheba smartly and return LOGO for Sheba', () => {
    const card = getFinancialInfo('5057851990005131');
    expect(card?.type).toBe('card');
    expect(card?.isValid).toBe(true);
    expect(card?.bank?.name).toBe('IranZamin');

    const shebaPasargad = getFinancialInfo('IR380570036181016016016101');
    expect(shebaPasargad?.type).toBe('sheba');
    expect(shebaPasargad?.bank?.name).toBe('Pasargad');
    expect(shebaPasargad?.bank?.color).toBe('#FFC72C');

    const invalid = getFinancialInfo('1234');
    expect(invalid?.type).toBe('unknown');
    expect(invalid?.isValid).toBe(false);
  });
});

it('rejects noncanonical IBAN check digits even when the remainder matches', () => {
  expect(isSheba('IR000000000000000000000009')).toBe(false);
  expect(isSheba('IR970000000000000000000009')).toBe(true);
});
