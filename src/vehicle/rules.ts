import { PLATE_CITY_CODES } from './plateCityCodes.ts';
import { MOTORCYCLE_CITY_CODES } from './motorcycleCityCodes.ts';
import { verifyAndNormalize } from '../shared/normalize.ts';

const ALL_PROVINCES: readonly {
  province: string;
  codes: readonly {
    code: string;
    details: readonly {
      city: string;
      letters: readonly string[];
    }[];
  }[];
}[] = PLATE_CITY_CODES;

export type PlateInfo = {
  province: string;
  city: string;
  isValid: boolean;
} | null;

/** Metadata resolved from an Iranian motorcycle license plate. */
export type MotorcyclePlateInfo = {
  province: string;
  city: string;
  cityCode: string;
  serial: string;
  formatted: string;
  isValid: boolean;
} | null;

/** Look up province and city metadata for a car license plate. */
export function getPlateInfo(plate: string): PlateInfo {
  const nPlate = verifyAndNormalize(plate).replace(/[\s-]/g, '');
  const regex = /^(\d{2})(الف|[A-Za-z]|(?=\p{Script=Arabic})\p{Letter})(\d{3})(\d{2})$/u;
  const match = nPlate.match(regex);

  if (!match) return null;

  const left = match[1];
  const letter = match[2];
  const right = match[3];
  const cityCode = match[4];
  if (!left || !letter || !right || !cityCode || left === '00' || right === '000') return null;

  for (const provinceData of ALL_PROVINCES) {
    const codeEntry = provinceData.codes.find((c) => {
      const codeStr = c.code;
      if (codeStr.includes(',')) {
        return codeStr
          .split(',')
          .map((x) => x.trim())
          .includes(cityCode);
      }
      return codeStr === cityCode;
    });

    if (codeEntry) {
      const cityDetail = codeEntry.details.find((d) => {
        return d.letters.includes(letter) || d.letters.includes('تمام حروف');
      });

      if (cityDetail) {
        return {
          province: provinceData.province,
          city: cityDetail.city,
          isValid: true,
        };
      }
    }
  }
  return null;
}

/** Check whether a string is a valid Iranian car license plate. */
export function isPlateNumber(plate: string): boolean {
  return getPlateInfo(plate) !== null;
}

/** Look up province, city, and formatted form for an Iranian motorcycle license plate. */
export function getMotorcyclePlateInfo(plate: string): MotorcyclePlateInfo {
  const cleaned = verifyAndNormalize(plate).replace(/[\s-]/g, '');
  const match = cleaned.match(/^([1-9]\d{2})(\d{5})$/);
  if (!match) return null;

  const cityCode = match[1];
  const serial = match[2];
  if (!cityCode || !serial || serial === '00000') return null;

  const codeNum = Number(cityCode);
  const entry = MOTORCYCLE_CITY_CODES.find((range) => codeNum >= range.min && codeNum <= range.max);
  if (!entry) return null;

  return {
    province: entry.province,
    city: entry.city,
    cityCode,
    serial,
    formatted: `${cityCode}-${serial}`,
    isValid: true,
  };
}

/** Check whether a string is a valid Iranian motorcycle license plate. */
export function isMotorcyclePlate(plate: string): boolean {
  return getMotorcyclePlateInfo(plate) !== null;
}
