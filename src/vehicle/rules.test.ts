import { describe, it, expect } from 'vitest';
import * as v from 'valibot';
import { isPlateNumber, getPlateInfo, isMotorcyclePlate, getMotorcyclePlateInfo } from './rules.ts';
import { motorcyclePlate, vMotorcyclePlate } from './actions.ts';

describe('Vehicle Validations', () => {
  it('should validate Plate Number correctly', () => {
    expect(isPlateNumber('12ب345-11')).toBe(true);
    expect(isPlateNumber('12ب34511')).toBe(true);
    expect(isPlateNumber('۶۴م۳۲۲-۲۳')).toBe(true);
    expect(isPlateNumber('1234567')).toBe(false);
  });

  it('should extract Plate Info correctly', () => {
    const info = getPlateInfo('11ب222-15');
    expect(info?.province).toBe('آذربایجان شرقی');
    expect(info?.city).toBe('تبریز');

    const infoFarsi = getPlateInfo('۶۴م۳۲۲-۲۳');
    expect(infoFarsi?.province).toBe('اصفهان');
    expect(infoFarsi?.city).toBe('نایین');
  });

  it('should validate and inspect motorcycle plates', () => {
    expect(isMotorcyclePlate('123-45678')).toBe(true);
    expect(isMotorcyclePlate('۱۲۳ ۴۵۶۷۸')).toBe(true);
    expect(isMotorcyclePlate('12345678')).toBe(true);
    expect(isMotorcyclePlate('012-45678')).toBe(false);
    expect(isMotorcyclePlate('123-00000')).toBe(false);
    expect(isMotorcyclePlate('999-45678')).toBe(false);

    expect(getMotorcyclePlateInfo('۱۲۳ ۴۵۶۷۸')).toEqual({
      province: 'تهران',
      city: 'تهران',
      cityCode: '123',
      serial: '45678',
      formatted: '123-45678',
      isValid: true,
    });
    expect(getMotorcyclePlateInfo('615-12345')?.province).toBe('اصفهان');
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
