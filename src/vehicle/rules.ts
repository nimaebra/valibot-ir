import { PLATE_CITY_CODES } from './plateCityCodes.ts';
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

export function getPlateInfo(plate: string): PlateInfo {
  const nPlate = verifyAndNormalize(plate).replace(/[\s-]/g, '');
  const regex = /^(\d{2})(الف|[A-Za-z]|(?=\p{Script=Arabic})\p{Letter})(\d{3})(\d{2})$/u;
  const match = nPlate.match(regex);

  if (!match) return null;

  const letter = match[2];
  const cityCode = match[4];
  if (!letter || !cityCode) return null;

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

export function isPlateNumber(plate: string): boolean {
  return getPlateInfo(plate) !== null;
}
