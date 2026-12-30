import { describe, it, expect } from 'vitest';
import * as v from 'valibot';
import { isPlateNumber, getPlateInfo, isMotorcyclePlate, getMotorcyclePlateInfo } from './rules.ts';
import { motorcyclePlate, plateNumber, vMotorcyclePlate, vPlateNumber } from './actions.ts';

describe('Vehicle Validations', () => {
  it('should validate Plate Number correctly', () => {
    expect(isPlateNumber('12ب345-11')).toBe(true);
    expect(isPlateNumber('12ب34511')).toBe(true);
    expect(isPlateNumber('۶۴م۳۲۲-۲۳')).toBe(true);
    expect(isPlateNumber('١٢ي٣٤٥-١١')).toBe(true); // Arabic digits & yeh
    expect(isPlateNumber('00ب000-11')).toBe(false);
    expect(isPlateNumber('00ب123-11')).toBe(false);
    expect(isPlateNumber('12ب000-11')).toBe(false);
    expect(isPlateNumber('12ب345-90')).toBe(false); // unknown city code
    expect(isPlateNumber('1234567')).toBe(false);
    expect(isPlateNumber('1ب345-11')).toBe(false); // wrong digit count
    expect(v.is(vPlateNumber(), '12ب345-11')).toBe(true);
    expect(v.is(v.pipe(v.string(), plateNumber()), '12ب345-11')).toBe(true);
  });

  it('should extract Plate Info correctly including multi-code and wildcard entries', () => {
    const info = getPlateInfo('11ب222-15');
    expect(info?.province).toBe('آذربایجان شرقی');
    expect(info?.city).toBe('تبریز');

    const infoFarsi = getPlateInfo('۶۴م۳۲۲-۲۳');
    expect(infoFarsi?.province).toBe('اصفهان');
    expect(infoFarsi?.city).toBe('نایین');

    expect(getPlateInfo('12الف345-16')?.isValid).toBe(true);
    expect(getPlateInfo('12ي345-11')).toEqual({
      province: 'تهران',
      city: 'تهران (شهر)',
      isValid: true,
    });
    expect(getPlateInfo('00ب123-11')).toBeNull();
    expect(getPlateInfo('12ب000-11')).toBeNull();
    expect(getPlateInfo('12x345-11')).toBeNull();
  });

  it('should validate and inspect motorcycle plates', () => {
    expect(isMotorcyclePlate('123-45678')).toBe(true);
    expect(isMotorcyclePlate('۱۲۳ ۴۵۶۷۸')).toBe(true);
    expect(isMotorcyclePlate('١٢٣-٤٥٦٧٨')).toBe(true);
    expect(isMotorcyclePlate('12345678')).toBe(true);
    expect(isMotorcyclePlate('012-45678')).toBe(false); // leading zero
    expect(isMotorcyclePlate('123-00000')).toBe(false); // zero serial
    expect(isMotorcyclePlate('999-45678')).toBe(false); // out-of-range city code
    expect(isMotorcyclePlate('12-45678')).toBe(false); // too short
    expect(isMotorcyclePlate('123-456789')).toBe(false); // too long
    expect(isMotorcyclePlate('123-4567a')).toBe(false);

    expect(getMotorcyclePlateInfo('۱۲۳ ۴۵۶۷۸')).toEqual({
      province: 'تهران',
      city: 'تهران',
      cityCode: '123',
      serial: '45678',
      formatted: '123-45678',
      isValid: true,
    });
    expect(getMotorcyclePlateInfo('615-12345')?.province).toBe('اصفهان');
    expect(getMotorcyclePlateInfo('999-12345')).toBeNull();
    expect(v.parse(vMotorcyclePlate(), '123-45678')).toBe('123-45678');
    expect(v.parse(v.pipe(v.string(), motorcyclePlate()), '۱۲۳ ۴۵۶۷۸')).toBe('۱۲۳ ۴۵۶۷۸');
  });
});

it('restricts wildcard plate positions to letters', () => {
  expect(isPlateNumber('12ب34516')).toBe(true);
  expect(isPlateNumber('12الف34516')).toBe(true);
  expect(isPlateNumber('12،34516')).toBe(false);
  expect(isPlateNumber('12بب34516')).toBe(false);
});
