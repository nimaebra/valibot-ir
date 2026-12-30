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
import {
  landline,
  mobile,
  postalCode,
  trackingCode,
  vLandline,
  vMobile,
  vPostalCode,
  vTrackingCode,
} from './actions.ts';

describe('Contact Validations', () => {
  it('should validate Mobile Number correctly across strictZero modes and separators', () => {
    const inputs: [string, boolean, boolean, boolean][] = [
      ['09121234567', true, true, false],
      ['9121234567', true, false, true],
      ['+989121234567', true, false, false],
      ['00989121234567', true, false, false],
      ['۰۹۱۲۱۲۳۴۵۶۷', true, true, false],
      ['٩١٢١٢٣٤٥٦٧', true, false, true],
      ['08121234567', false, false, false],
      ['0912123456', false, false, false],
      ['091212345678', false, false, false],
    ];
    for (const [input, optOk, trueOk, falseOk] of inputs) {
      expect(isIranianMobile(input, { strictZero: 'optional' })).toBe(optOk);
      expect(isIranianMobile(input, { strictZero: true })).toBe(trueOk);
      expect(isIranianMobile(input, { strictZero: false })).toBe(falseOk);
    }

    expect(isIranianMobile('0912-123-4567')).toBe(false);
    expect(isIranianMobile('0912 123 4567', { allowSeparators: true })).toBe(true);
    expect(isIranianMobile('0912-123-4567', { allowSeparators: true })).toBe(true);
    expect(isIranianMobile('0912\n1234567', { allowSeparators: true })).toBe(false);
    expect(isIranianMobile('0912\t1234567', { allowSeparators: true })).toBe(false);
    expect(v.is(vMobile({ allowSeparators: true }), '0912 123-4567')).toBe(true);
    expect(v.is(v.pipe(v.string(), mobile({ strictZero: true })), '09121234567')).toBe(true);
  });

  it('should extract Mobile Operator correctly for all operators and formats', () => {
    expect(getMobileOperator('09121234567')?.name).toBe('MCI');
    expect(getMobileOperator('9121234567')?.name).toBe('MCI');
    expect(getMobileOperator('+98 912 123 4567')?.name).toBe('MCI');
    expect(getMobileOperator('0098-935-123-4567')?.name).toBe('Irancell');
    expect(getMobileOperator('00989951234567')?.name).toBe('MCI');
    expect(getMobileOperator('09001234567')?.name).toBe('Irancell');
    expect(getMobileOperator('09201234567')?.name).toBe('Rightel');
    expect(getMobileOperator('09981234567')?.name).toBe('Shatel');
    expect(getMobileOperator('0932')?.name).toBe('Taliya');
    expect(getMobileOperator('09991234567')).toMatchObject({ name: 'Samantel', logo: '' });
    expect(getMobileOperator('09891234567')).toBeNull(); // unknown prefix
    expect(getMobileOperator('091')).toBeNull(); // too short
    expect(getMobileOperator('')).toBeNull();
    expect(getMobileOperator('invalid')).toBeNull();
  });

  it('should validate Postal Code correctly', () => {
    expect(isPostalCode('1234567890')).toBe(true);
    expect(isPostalCode('۱۲۳۴۵۶۷۸۹۰')).toBe(true);
    expect(isPostalCode('١٢٣٤٥٦٧٨٩٠')).toBe(true);
    expect(isPostalCode('0234567890')).toBe(false);
    expect(isPostalCode('12345-67890')).toBe(false);
    expect(isPostalCode('12345-67890', { allowHyphen: true })).toBe(true);
    expect(isPostalCode('1234-567890', { allowHyphen: true })).toBe(false);
    expect(isPostalCode('12345--67890', { allowHyphen: true })).toBe(false);
    expect(isPostalCode('1345617891', { strict: true })).toBe(true);
    expect(isPostalCode('1234567890', { strict: true })).toBe(false); // 2 in pos 1-4
    expect(isPostalCode('1345017891', { strict: true })).toBe(false); // 0 in pos 5
    expect(isPostalCode('1345217891', { strict: true })).toBe(false); // 2 in pos 5
    expect(isPostalCode('1345517891', { strict: true })).toBe(false); // 5 in pos 5
    expect(isPostalCode('1345627891', { strict: true })).toBe(false); // 2 in pos 6-10
    expect(isPostalCode('1111167891', { strict: true })).toBe(false); // 4 identical leading
    expect(isPostalCode('1345600000', { strict: true })).toBe(false); // trailing 00000
    expect(isPostalCode('13456-17891', { strict: true, allowHyphen: true })).toBe(true);
    expect(v.is(vPostalCode({ strict: true }), '1345617891')).toBe(true);
    expect(v.is(v.pipe(v.string(), postalCode({ allowHyphen: true })), '12345-67890')).toBe(true);
  });

  it('should extract Postal Code info correctly', () => {
    const tehranInfo = getPostalCodeInfo('1111112345');
    expect(tehranInfo).not.toBeNull();
    expect(tehranInfo?.province.name).toBe('تهران');
    expect(tehranInfo?.city.name_en).toContain('Tehran Municipality');
    expect(getPostalCodeInfo('11111-12345')).toEqual(tehranInfo);
    expect(getPostalCodeInfo('۱۱۱۱۱۱۲۳۴۵')).toEqual(tehranInfo);

    const tabrizInfo = getPostalCodeInfo('5133100000');
    expect(tabrizInfo).not.toBeNull();
    expect(tabrizInfo?.city.name_fa).toBe('تبریز');

    expect(getPostalCodeInfo('9999999999')).toBeNull();
    expect(getPostalCodeInfo('0111112345')).toBeNull();
    expect(getPostalCodeInfo('11111')).toBeNull();
    expect(getPostalCodeInfo('abcdefghij')).toBeNull();
  });

  it('should validate Landline correctly', () => {
    expect(isLandline('02122334455')).toBe(true);
    expect(isLandline('۰۲۱۲۲۳۳۴۴۵۵')).toBe(true);
    expect(isLandline('09922334455')).toBe(false);
    expect(isLandline('2122334455')).toBe(false);
    expect(isLandline('+982122334455')).toBe(false);
    expect(isLandline('+982122334455', { allowInternational: true })).toBe(true);
    expect(isLandline('00982122334455', { allowInternational: true })).toBe(true);
    expect(
      isLandline('+98 21-2233-4455', { allowInternational: true, allowSeparators: true }),
    ).toBe(true);
    expect(isLandline('+98\n2122334455', { allowInternational: true, allowSeparators: true })).toBe(
      false,
    );
    expect(isLandline('021\t22334455', { allowSeparators: true })).toBe(false);
    expect(v.is(vLandline({ allowInternational: true }), '+982122334455')).toBe(true);
    expect(v.is(v.pipe(v.string(), landline({ allowSeparators: true })), '021-22334455')).toBe(
      true,
    );
  });

  it('should extract Landline info correctly', () => {
    const tehran = getLandlineInfo('02122334455');
    expect(tehran).toEqual({
      province: 'Tehran',
      city: 'Tehran',
      province_fa: 'تهران',
      city_fa: 'تهران',
    });
    expect(getLandlineInfo('2122334455')).toEqual(tehran);
    expect(getLandlineInfo('+98 21-2233-4455')).toEqual(tehran);

    const karaj = getLandlineInfo('02633333333');
    expect(karaj).toEqual({
      province: 'Alborz',
      city: 'Karaj',
      province_fa: 'البرز',
      city_fa: 'کرج',
    });
    expect(getLandlineInfo('0098 26 3333 3333')).toEqual(karaj);

    expect(getLandlineInfo('09922334455')).toBeNull();
    expect(getLandlineInfo('constructor')).toBeNull();
    expect(getLandlineInfo('__proto__')).toBeNull();
    expect(getLandlineInfo('')).toBeNull();
  });

  it('should validate Iran Post tracking codes', () => {
    const sample = '123456789012345678901234';
    expect(isTrackingCode(sample)).toBe(true);
    expect(isTrackingCode('۱۲۳۴۵۶۷۸۹۰۱۲۳۴۵۶۷۸۹۰۱۲۳۴')).toBe(true);
    expect(isTrackingCode('١٢٣٤٥٦٧٨٩٠١٢٣٤٥٦٧٨٩٠١٢٣٤')).toBe(true);
    expect(isTrackingCode('1'.repeat(24))).toBe(false);
    expect(isTrackingCode('12345678901234567890123')).toBe(false); // 23
    expect(isTrackingCode('1234567890123456789012345')).toBe(false); // 25
    expect(isTrackingCode('1234-5678-9012-3456-7890-1234')).toBe(false);
    expect(isTrackingCode('1234-5678-9012-3456-7890-1234', { allowSeparators: true })).toBe(true);
    expect(isTrackingCode('1234 5678 9012 3456 7890 1234', { allowSeparators: true })).toBe(true);
    expect(isTrackingCode('1234\n56789012345678901234', { allowSeparators: true })).toBe(false);
    expect(isTrackingCode('1234\t56789012345678901234', { allowSeparators: true })).toBe(false);
    expect(v.parse(vTrackingCode(), sample)).toBe(sample);
    expect(v.parse(v.pipe(v.string(), trackingCode()), sample)).toBe(sample);
  });
});

it('recognizes international landline prefixes regardless of partial length', () => {
  expect(getLandlineInfo('+982112345')).toEqual(getLandlineInfo('021'));
  expect(getLandlineInfo('00982112345')).toEqual(getLandlineInfo('021'));
});
