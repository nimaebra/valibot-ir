import { describe, it, expect } from 'vitest';
import * as v from 'valibot';
import { isMelliCode, isShenaseMelli, isPassport, getNationalCodeInfo } from './rules.ts';
import {
  legalEntityId,
  nationalCode,
  passport,
  vLegalEntityId,
  vNationalCode,
  vPassport,
} from './actions.ts';

describe('Identity Validations', () => {
  it('should validate Melli Code correctly', () => {
    expect(isMelliCode('1234567891')).toBe(true);
    expect(isMelliCode('0084575948')).toBe(true);
    expect(isMelliCode('0010350829')).toBe(true); // remainder >= 2
    expect(isMelliCode('0000000010')).toBe(false);
    expect(isMelliCode('0000000001')).toBe(false);
    expect(isMelliCode('0012341010')).toBe(true); // sum % 11 === 0 check digit 0
    expect(isMelliCode('0012341071')).toBe(true); // sum % 11 === 1 check digit 1
    expect(isMelliCode('1234567890')).toBe(false);
    expect(isMelliCode('۱۲۳۴۵۶۷۸۹۱')).toBe(true);
    expect(isMelliCode('١٢٣٤٥٦٧٨٩١')).toBe(true); // Arabic-Indic
    expect(isMelliCode('۱۲34۵6٧8۹1')).toBe(true); // mixed
    expect(isMelliCode('123456789')).toBe(false); // too short
    expect(isMelliCode('12345678910')).toBe(false); // too long
    expect(isMelliCode('123-456-7891')).toBe(false);
    expect(isMelliCode(' 1234567891 ')).toBe(false);
    for (let d = 0; d <= 9; d++) {
      expect(isMelliCode(String(d).repeat(10))).toBe(false);
    }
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
    expect(getNationalCodeInfo('٠٠٨٤٥٧٥٩٤٨')?.prefix).toBe('008');
    expect(getNationalCodeInfo('2291234567')?.province).toBe('فارس');
    expect(getNationalCodeInfo('1371234567')?.city).toBe('تبریز');
    expect(getNationalCodeInfo('9991234567')).toBeNull();
    expect(getNationalCodeInfo('008')).toBeNull();
    expect(getNationalCodeInfo('abcdefghij')).toBeNull();
  });

  it('should validate Shenase Melli correctly', () => {
    expect(isShenaseMelli('10100448712')).toBe(true);
    expect(isShenaseMelli('۱۰۱۰۰۴۴۸۷۱۲')).toBe(true);
    expect(isShenaseMelli('١٠١٠٠٤٤٨٧١٢')).toBe(true);
    expect(isShenaseMelli('14003357228')).toBe(false);
    expect(isShenaseMelli('10100448700')).toBe(false);
    expect(isShenaseMelli('00000012345')).toBe(false); // 6+ leading zeros
    expect(isShenaseMelli('00000000009')).toBe(false);
    expect(isShenaseMelli('00000000000')).toBe(false);
    expect(isShenaseMelli('11111111111')).toBe(false);
    expect(isShenaseMelli('1010044871')).toBe(false); // 10 digits
    expect(isShenaseMelli('101004487123')).toBe(false); // 12 digits
    expect(isShenaseMelli('1010044871a')).toBe(false);

    // Find and assert valid remainder === 0 and remainder === 10 (check digit 0) cases
    const makeShenase = (base10: string): string => {
      const tenth = Number(base10[9]);
      const weights = [29, 27, 23, 19, 17, 29, 27, 23, 19, 17];
      let sum = 0;
      for (const [i, w] of weights.entries()) {
        sum += (Number(base10[i]) + tenth + 2) * w;
      }
      const rem = sum % 11;
      return base10 + String(rem === 10 ? 0 : rem);
    };
    expect(isShenaseMelli(makeShenase('1010044872'))).toBe(true);
    let foundRem0 = false;
    let foundRem10 = false;
    for (let n = 0; n < 200 && (!foundRem0 || !foundRem10); n++) {
      const base10 = '1010044' + String(n).padStart(3, '0');
      const tenth = Number(base10[9]);
      const weights = [29, 27, 23, 19, 17, 29, 27, 23, 19, 17];
      let sum = 0;
      for (const [i, w] of weights.entries()) {
        sum += (Number(base10[i]) + tenth + 2) * w;
      }
      const rem = sum % 11;
      if (rem === 0 && !foundRem0) {
        expect(isShenaseMelli(base10 + '0')).toBe(true);
        foundRem0 = true;
      }
      if (rem === 10 && !foundRem10) {
        expect(isShenaseMelli(base10 + '0')).toBe(true);
        expect(isShenaseMelli(base10 + '1')).toBe(false);
        foundRem10 = true;
      }
    }
    expect(foundRem0).toBe(true);
    expect(foundRem10).toBe(true);
  });

  it('should validate Passport correctly', () => {
    expect(isPassport('A12345678')).toBe(true);
    expect(isPassport('a12345678')).toBe(true);
    expect(isPassport('Z123456789')).toBe(true);
    expect(isPassport('A۱۲۳۴۵۶۷۸')).toBe(true);
    expect(isPassport('A١٢٣٤٥٦٧٨٩')).toBe(true);
    expect(isPassport('12345678')).toBe(false);
    expect(isPassport('A1234567')).toBe(false); // 7 digits
    expect(isPassport('A1234567890')).toBe(false); // 10 digits
    expect(isPassport('AB12345678')).toBe(false); // 2 letters
    expect(isPassport('آ12345678')).toBe(false); // Persian letter
    expect(isPassport('A 12345678')).toBe(false); // space
  });

  it('supports schema and action messages in fa, en, and custom overrides', () => {
    const pairs = [
      [vNationalCode, nationalCode, 'کد ملی نامعتبر است', 'Invalid national code'],
      [
        vLegalEntityId,
        legalEntityId,
        'شناسه ملی نامعتبر است',
        'Invalid legal person ID (Shenase Melli)',
      ],
      [vPassport, passport, 'شماره گذرنامه نامعتبر است', 'Invalid passport number'],
    ] as const;

    for (const [schemaFn, actionFn, faMsg, enMsg] of pairs) {
      expect(v.safeParse(schemaFn(), 'bad').issues?.[0]?.message).toBe(faMsg);
      expect(v.safeParse(schemaFn({ locale: 'en' }), 'bad').issues?.[0]?.message).toBe(enMsg);
      expect(
        v.safeParse(v.pipe(v.string(), actionFn({ message: 'custom-err' })), 'bad').issues?.[0]
          ?.message,
      ).toBe('custom-err');
    }
  });
});
