import { describe, it, expect } from 'vitest';
import * as v from 'valibot';
import {
  isCardNumber,
  isSheba,
  getBankInfo,
  getBankFromSheba,
  getFinancialInfo,
  isFinancialValue,
  formatCardNumber,
  maskCardNumber,
  formatSheba,
  isSayadId,
} from './rules.ts';
import { cardNumber, financial, sayadId, sheba, vSayadId } from './actions.ts';

describe('Financial Validations', () => {
  it('should validate Card Number correctly', () => {
    expect(isCardNumber('6274121940067465')).toBe(true);
    expect(isCardNumber('۶۲۷۴ ۱۲۱۹ ۴۰۰۶ ۷۴۶۵')).toBe(true);
    expect(isCardNumber('٦٢٧٤-١٢١٩-٤٠٠٦-٧٤٦٥')).toBe(true);
    expect(isCardNumber('6037991155667781')).toBe(false);
    expect(isCardNumber('0000000000000000')).toBe(false);
    expect(isCardNumber('627412194006746')).toBe(false); // 15 digits
    expect(isCardNumber('62741219400674650')).toBe(false); // 17 digits
    expect(isCardNumber('627412194006746a')).toBe(false);
    expect(v.is(v.pipe(v.string(), cardNumber()), '6274121940067465')).toBe(true);
  });

  it('should validate Sheba correctly', () => {
    expect(isSheba('IR330620000000202901868005')).toBe(true);
    expect(isSheba('ir33 0620-0000-0020-2901-8680-05')).toBe(true);
    expect(isSheba('IR۳۳۰۶۲۰۰۰۰۰۰۰۲۰۲۹۰۱۸۶۸۰۰۵')).toBe(true);
    expect(isSheba('IR140120000000000000000001')).toBe(false);
    expect(isSheba('IR010000000000000000000000')).toBe(false); // check < 02
    expect(isSheba('IR990000000000000000000000')).toBe(false); // check > 98
    expect(isSheba('DE89370400440532013000')).toBe(false); // non-IR
    expect(isSheba('IR33062000000020290186800')).toBe(false); // short
    expect(isSheba('IR3306200000002029018680050')).toBe(false); // long
    expect(v.is(v.pipe(v.string(), sheba()), 'IR330620000000202901868005')).toBe(true);
  });

  it('should extract Bank Info correctly from Card', () => {
    const bank = getBankInfo('6037991155667788');
    expect(bank?.name).toBe('Melli');
    expect(bank?.color).toBe('#EF3F3E');
    expect(getBankInfo('603799')?.name).toBe('Melli');
    expect(getBankInfo('60379')).toBeNull();
    expect(getBankInfo('60379911556677889')).toBeNull();
    expect(getBankInfo('603799foo')).toBeNull();
    expect(getBankInfo('1234567812345678')).toBeNull();
    expect(getBankInfo('6392170000000000')?.name).toBe('Keshavarzi');
    expect(getBankInfo('6395990000000000')).toMatchObject({ name: 'Ghavamin', logo: '' });
    expect(getBankInfo('6367950000000000')?.name).toBe('Markazi');
    expect(getBankInfo('6279610000000000')?.name).toBe('SanatMadar');
  });

  it('should extract Bank Info directly from Sheba', () => {
    expect(getBankFromSheba('ir38 0570-036181016016016101')?.name).toBe('Pasargad');
    expect(getBankFromSheba('IR۳۸۰۵۷۰۰۳۶۱۸۱۰۱۶۰۱۶۰۱۶۱۰۱')?.name).toBe('Pasargad');
    expect(getBankFromSheba('IR38057')?.name).toBe('Pasargad');
    expect(getBankFromSheba('IR100100000000000000000000')?.name).toBe('Markazi');
    expect(getBankFromSheba('IR000520000000000000000000')?.name).toBe('Ghavamin');
    expect(getBankFromSheba('IR000750000000000000000000')?.name).toBe('Melal');
    expect(getBankFromSheba('IRXX057foo')).toBeNull();
    expect(getBankFromSheba('IR38057foo')).toBeNull();
    expect(getBankFromSheba('IR3805')).toBeNull();
    expect(getBankFromSheba('IR' + '0'.repeat(25))).toBeNull();
    expect(getBankFromSheba('IR009990000000000000000000')).toBeNull(); // unknown bank code
    expect(getBankFromSheba('123456')).toBeNull();
  });

  it('should format and mask cards and Sheba values safely', () => {
    expect(formatCardNumber('۶۲۷۴ ۱۲۱۹ ۴۰۰۶ ۷۴۶۵')).toBe('6274-1219-4006-7465');
    expect(formatCardNumber('6274121940067465', ' ')).toBe('6274 1219 4006 7465');
    expect(formatCardNumber('6274121940067465', '$&')).toBe('6274$&1219$&4006$&7465');
    expect(formatCardNumber('not-a-card')).toBe('notacard');

    expect(maskCardNumber('6274121940067465')).toBe('6274-12**-****-7465');
    expect(maskCardNumber('6274121940067465', { maskChar: '•', separator: ' ' })).toBe(
      '6274 12•• •••• 7465',
    );
    expect(maskCardNumber('6274121940067465', { maskChar: '🔒' })).toBe(
      '6274-12🔒🔒-🔒🔒🔒🔒-7465',
    );
    expect(maskCardNumber('6274121940067465', { visibleStart: 0, visibleEnd: 0 })).toBe(
      '****-****-****-****',
    );
    expect(maskCardNumber('6274121940067465', { visibleStart: 20, visibleEnd: 10 })).toBe(
      '6274-1219-4006-7465',
    );
    expect(maskCardNumber('6274121940067465', { visibleStart: 10, visibleEnd: 10 })).toBe(
      '6274-1219-4006-7465',
    );
    expect(maskCardNumber('6274121940067465', { visibleStart: -2, visibleEnd: 4 })).toBe(
      '****-****-****-7465',
    );
    expect(maskCardNumber('6274121940067465', { visibleStart: Number.NaN })).toBe(
      '6274-12**-****-7465',
    );
    expect(maskCardNumber('abc')).toBe('abc');

    expect(formatSheba('ir38-0570-036181016016016101')).toBe('IR38 0570 0361 8101 6016 0161 01');
    expect(formatSheba('IR380570036181016016016101', { separator: '-' })).toBe(
      'IR38-0570-0361-8101-6016-0161-01',
    );
    expect(formatSheba('IR380570', { separator: '$&' })).toBe('IR38$&0570');
    expect(formatSheba('   ')).toBe('');
  });

  it('should validate Sayad cheque IDs', () => {
    expect(isSayadId('1234567890123456')).toBe(true);
    expect(isSayadId('۱۲۳۴۵۶۷۸۹۰۱۲۳۴۵۶')).toBe(true);
    expect(isSayadId('١٢٣٤٥٦٧٨٩٠١٢٣٤٥٦')).toBe(true);
    expect(isSayadId('1111111111111111')).toBe(false);
    expect(isSayadId('1234-5678-9012-3456')).toBe(false);
    expect(isSayadId('1234-5678-9012-3456', { allowSeparators: true })).toBe(true);
    expect(isSayadId('1234\n567890123456', { allowSeparators: true })).toBe(false);
    expect(isSayadId('1234\t567890123456', { allowSeparators: true })).toBe(false);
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
    expect(isFinancialValue('5057851990005131')).toBe(true);
    expect(isFinancialValue('IR380570036181016016016101')).toBe(true);
    expect(v.is(v.pipe(v.string(), financial()), '5057851990005131')).toBe(true);

    const shebaPasargad = getFinancialInfo('IR380570036181016016016101');
    expect(shebaPasargad?.type).toBe('sheba');
    expect(shebaPasargad?.bank?.name).toBe('Pasargad');
    expect(shebaPasargad?.bank?.color).toBe('#FFC72C');

    expect(getFinancialInfo('IRXX057foo')).toEqual({
      type: 'sheba',
      value: 'IRXX057FOO',
      isValid: false,
      bank: null,
    });

    const invalid = getFinancialInfo('1234');
    expect(invalid?.type).toBe('unknown');
    expect(invalid?.isValid).toBe(false);
  });
});

it('rejects noncanonical IBAN check digits even when the remainder matches', () => {
  expect(isSheba('IR000000000000000000000009')).toBe(false);
  expect(isSheba('IR020000000000000000000007')).toBe(false);
  expect(isSheba('IR970000000000000000000009')).toBe(true);
});
