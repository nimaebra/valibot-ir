import { describe, it, expect } from 'vitest';
import * as v from 'valibot';
import {
  isIranianMobile,
  getMobileOperator,
  isPostalCode,
  getPostalCodeInfo,
  isLandline,
  getLandlineInfo,
  isTrackingCode,
} from './rules.ts';
import { trackingCode, vTrackingCode } from './actions.ts';

describe('Contact Validations', () => {
  it('should validate Mobile Number correctly', () => {
    expect(isIranianMobile('09121234567')).toBe(true);
    expect(isIranianMobile('09121234567', { strictZero: true })).toBe(true);
    expect(isIranianMobile('9121234567', { strictZero: true })).toBe(false);
    expect(isIranianMobile('09301234567')).toBe(true);
    expect(isIranianMobile('00989121234567')).toBe(true);
    expect(isIranianMobile('00989121234567', { strictZero: true })).toBe(false);
    expect(isIranianMobile('0912-123-4567')).toBe(false);
    expect(isIranianMobile('0912 123 4567', { allowSeparators: true })).toBe(true);
  });

  it('should extract Mobile Operator correctly', () => {
    const op = getMobileOperator('09121234567');
    expect(op?.name).toBe('MCI');

    const op2 = getMobileOperator('09351234567');
    expect(op2?.name).toBe('Irancell');

    expect(getMobileOperator('00989951234567')?.name).toBe('MCI');
    expect(getMobileOperator('09001234567')?.name).toBe('Irancell');
    expect(getMobileOperator('09991234567')).toMatchObject({ name: 'Samantel', logo: '' });
  });

  it('should validate Postal Code correctly', () => {
    expect(isPostalCode('1234567890')).toBe(true);
    expect(isPostalCode('0234567890')).toBe(false);
    expect(isPostalCode('12345-67890')).toBe(false);
    expect(isPostalCode('12345-67890', { allowHyphen: true })).toBe(true);
    expect(isPostalCode('1345617891', { strict: true })).toBe(true);
    expect(isPostalCode('1234567890', { strict: true })).toBe(false);
    expect(isPostalCode('1111167891', { strict: true })).toBe(false);
    expect(isPostalCode('1345600000', { strict: true })).toBe(false);
    expect(isPostalCode('13456-17891', { strict: true, allowHyphen: true })).toBe(true);
  });

  it('should extract Postal Code info correctly', () => {
    const tehranInfo = getPostalCodeInfo('1111112345');
    expect(tehranInfo).not.toBeNull();
    expect(tehranInfo?.province.name).toBe('تهران');
    expect(tehranInfo?.city.name_en).toContain('Tehran Municipality');
    expect(getPostalCodeInfo('11111-12345')).toEqual(tehranInfo);

    const tabrizInfo = getPostalCodeInfo('5133100000');
    expect(tabrizInfo).not.toBeNull();
    expect(tabrizInfo?.city.name_fa).toBe('تبریز');

    const invalidInfo = getPostalCodeInfo('9999999999');
    expect(invalidInfo).toBeNull();
  });

  it('should validate Landline correctly', () => {
    expect(isLandline('02122334455')).toBe(true);
    expect(isLandline('09922334455')).toBe(false);
    expect(isLandline('2122334455')).toBe(false);
    expect(isLandline('+982122334455')).toBe(false);
    expect(isLandline('+982122334455', { allowInternational: true })).toBe(true);
    expect(isLandline('00982122334455', { allowInternational: true })).toBe(true);
    expect(
      isLandline('+98 21-2233-4455', { allowInternational: true, allowSeparators: true }),
    ).toBe(true);
  });

  it('should extract Landline info correctly', () => {
    const tehran = getLandlineInfo('02122334455');
    expect(tehran).toEqual({
      province: 'Tehran',
      city: 'Tehran',
      province_fa: 'تهران',
      city_fa: 'تهران',
    });

    const karaj = getLandlineInfo('02633333333');
    expect(karaj).toEqual({
      province: 'Alborz',
      city: 'Karaj',
      province_fa: 'البرز',
      city_fa: 'کرج',
    });

    const invalid = getLandlineInfo('09922334455');
    expect(invalid).toBeNull();
  });

  it('should validate Iran Post tracking codes', () => {
    const sample = '123456789012345678901234';
    expect(isTrackingCode(sample)).toBe(true);
    expect(isTrackingCode('۱۲۳۴۵۶۷۸۹۰۱۲۳۴۵۶۷۸۹۰۱۲۳۴')).toBe(true);
    expect(isTrackingCode('1'.repeat(24))).toBe(false);
    expect(isTrackingCode('12345678901234567890123')).toBe(false);
    expect(isTrackingCode('1234-5678-9012-3456-7890-1234')).toBe(false);
    expect(isTrackingCode('1234-5678-9012-3456-7890-1234', { allowSeparators: true })).toBe(true);
    expect(v.parse(vTrackingCode(), sample)).toBe(sample);
    expect(v.parse(v.pipe(v.string(), trackingCode()), sample)).toBe(sample);
  });
});

it('recognizes international landline prefixes regardless of partial length', () => {
  expect(getLandlineInfo('+982112345')).toEqual(getLandlineInfo('021'));
  expect(getLandlineInfo('00982112345')).toEqual(getLandlineInfo('021'));
});
