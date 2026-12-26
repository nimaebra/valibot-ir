import { describe, it, expect } from 'vitest';
import { isMelliCode, isShenaseMelli, isPassport, getNationalCodeInfo } from './rules.ts';

describe('Identity Validations', () => {
  it('should validate Melli Code correctly', () => {
    expect(isMelliCode('1234567891')).toBe(true);
    expect(isMelliCode('1234567890')).toBe(false);
    expect(isMelliCode('1111111111')).toBe(false);
    expect(isMelliCode('۱۲۳۴۵۶۷۸۹۱')).toBe(true);
  });

  it('should look up national code issuing office', () => {
    expect(getNationalCodeInfo('0084575948')).toEqual({
      province: 'تهران',
      city: 'تهران مرکزی',
      prefix: '008',
    });
    expect(getNationalCodeInfo('۱۲۸۴۵۶۷۸۹۰')).toEqual({
      province: 'اصفهان',
      city: 'اصفهان',
      prefix: '128',
    });
    expect(getNationalCodeInfo('2291234567')?.province).toBe('فارس');
    expect(getNationalCodeInfo('1371234567')?.city).toBe('تبریز');
    expect(getNationalCodeInfo('9991234567')).toBeNull();
    expect(getNationalCodeInfo('008')).toBeNull();
  });

  it('should validate Shenase Melli correctly', () => {
    expect(isShenaseMelli('10100448712')).toBe(true);
    expect(isShenaseMelli('14003357228')).toBe(false);
    expect(isShenaseMelli('00000000009')).toBe(false);
    expect(isShenaseMelli('00000000000')).toBe(false);
    expect(isShenaseMelli('11111111111')).toBe(false);
  });

  it('should validate Passport correctly', () => {
    expect(isPassport('A12345678')).toBe(true);
    expect(isPassport('12345678')).toBe(false);
  });
});
