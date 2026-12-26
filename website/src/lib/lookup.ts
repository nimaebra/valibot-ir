import {
  getBankInfo,
  getBillInfo,
  getCryptoInfo,
  getFinancialInfo,
  getJalaliDateInfo,
  getLandlineInfo,
  getMobileOperator,
  getMotorcyclePlateInfo,
  getNationalCodeInfo,
  getPlateInfo,
  getPostalCodeInfo,
  jalaliToGregorian,
} from 'valibot-ir';
import type { Language } from './catalog.ts';

export interface LookupRow {
  label: string;
  value: string;
  ltr?: boolean;
}

export function runLookup(
  schema: string,
  input: string | { billId: string; paymentId: string },
  lang: Language,
): LookupRow[] {
  const fa = lang === 'fa';
  const rows: LookupRow[] = [];

  try {
    if (schema === 'vNationalCode' && typeof input === 'string') {
      const info = getNationalCodeInfo(input);
      if (info) {
        rows.push({ label: fa ? 'استان' : 'Province', value: info.province });
        rows.push({ label: fa ? 'شهر صدور' : 'Issuing city', value: info.city });
      }
    } else if (schema === 'vMobile' && typeof input === 'string') {
      const info = getMobileOperator(input);
      if (info) {
        rows.push({
          label: fa ? 'اپراتور' : 'Operator',
          value: fa ? info.label : info.name,
        });
      }
    } else if (schema === 'vCardNumber' && typeof input === 'string') {
      const bank = getBankInfo(input);
      if (bank) {
        rows.push({
          label: fa ? 'بانک' : 'Bank',
          value: fa ? bank.label : bank.name,
        });
        rows.push({
          label: fa ? 'قالب‌بندی' : 'Formatted',
          value: bank.formatted,
          ltr: true,
        });
      }
    } else if ((schema === 'vSheba' || schema === 'vFinancial') && typeof input === 'string') {
      const info = getFinancialInfo(input);
      if (info) {
        rows.push({
          label: fa ? 'نوع' : 'Kind',
          value: info.type,
          ltr: true,
        });
        if (info.bank) {
          rows.push({
            label: fa ? 'بانک' : 'Bank',
            value: fa ? info.bank.label : info.bank.name,
          });
        }
      }
    } else if (schema === 'vLandline' && typeof input === 'string') {
      const info = getLandlineInfo(input);
      if (info) {
        rows.push({ label: fa ? 'شهر' : 'City', value: fa ? info.city_fa : info.city });
        rows.push({
          label: fa ? 'استان' : 'Province',
          value: fa ? info.province_fa : info.province,
        });
      }
    } else if (schema === 'vPostalCode' && typeof input === 'string') {
      const info = getPostalCodeInfo(input);
      if (info) {
        rows.push({
          label: fa ? 'شهر' : 'City',
          value: fa ? info.city.name_fa : info.city.name_en,
        });
        rows.push({ label: fa ? 'استان' : 'Province', value: info.province.name });
      }
    } else if (schema === 'vPlateNumber' && typeof input === 'string') {
      const info = getPlateInfo(input);
      if (info) {
        rows.push({ label: fa ? 'استان' : 'Province', value: info.province });
        rows.push({ label: fa ? 'شهر' : 'City', value: info.city });
      }
    } else if (schema === 'vMotorcyclePlate' && typeof input === 'string') {
      const info = getMotorcyclePlateInfo(input);
      if (info) {
        rows.push({ label: fa ? 'استان' : 'Province', value: info.province });
        rows.push({ label: fa ? 'شهر' : 'City', value: info.city });
        rows.push({ label: fa ? 'قالب‌بندی' : 'Formatted', value: info.formatted, ltr: true });
      }
    } else if (schema === 'vJalaliDate' && typeof input === 'string') {
      const info = getJalaliDateInfo(input);
      if (info) {
        rows.push({
          label: fa ? 'سال کبیسه' : 'Leap year',
          value: info.isLeap ? (fa ? 'بله' : 'Yes') : fa ? 'خیر' : 'No',
        });
        const g = jalaliToGregorian(info.year, info.month, info.day);
        if (g) {
          rows.push({
            label: fa ? 'معادل میلادی' : 'Gregorian',
            value: `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.day).padStart(2, '0')}`,
            ltr: true,
          });
        }
      }
    } else if (schema === 'vBillId' && typeof input === 'string') {
      const info = getBillInfo(input);
      if (info) {
        rows.push({
          label: fa ? 'نوع قبض' : 'Bill type',
          value: fa ? info.type.label : info.type.slug,
          ltr: !fa,
        });
      }
    } else if (schema === 'vBillPayment' && typeof input === 'object') {
      const info = getBillInfo(input.billId, input.paymentId);
      if (info) {
        rows.push({
          label: fa ? 'نوع قبض' : 'Bill type',
          value: fa ? info.type.label : info.type.slug,
          ltr: !fa,
        });
        if (info.amount > 0) {
          rows.push({
            label: fa ? 'مبلغ (ریال)' : 'Amount (IRR)',
            value: fa ? info.formattedAmount : info.amount.toLocaleString('en-US'),
            ltr: !fa,
          });
        }
      }
    } else if (schema === 'vCryptoAddress' && typeof input === 'string') {
      const info = getCryptoInfo(input);
      if (info && info.isValid) {
        rows.push({ label: fa ? 'شبکه' : 'Network', value: info.network, ltr: true });
        rows.push({ label: fa ? 'نماد' : 'Ticker', value: info.ticker, ltr: true });
      }
    }
  } catch {
    return [];
  }

  return rows;
}
