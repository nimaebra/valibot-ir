import * as v from 'valibot';
import { getMessage, type BaseOptions } from '../shared/messages.ts';
import { transformToCurrency, formatCurrency, numberToText } from './rules.ts';

export interface CurrencyOptions extends BaseOptions {
  min?: number;
  max?: number;
}
export interface CurrencyInfo {
  value: number;
  formatted: string;
  text: string;
}

function amountAction<Input extends string | number, Output>(
  options: CurrencyOptions | undefined,
  defaultMin: number,
  convert: (value: number) => Output,
) {
  return v.rawTransform<Input, Output>(({ dataset, addIssue, NEVER }) => {
    const value = transformToCurrency(dataset.value);
    if (value === null || Math.abs(value) > Number.MAX_SAFE_INTEGER) {
      addIssue({ message: getMessage('currency', options) });
      return NEVER;
    }
    if (value < (options?.min ?? defaultMin)) {
      addIssue({ message: getMessage('currencyMin', options) });
      return NEVER;
    }
    if (value > (options?.max ?? Number.MAX_SAFE_INTEGER)) {
      addIssue({ message: getMessage('currencyMax', options) });
      return NEVER;
    }
    return convert(value);
  });
}
function amountInput(options?: BaseOptions) {
  return v.union([v.string(), v.number()], getMessage('currency', options));
}

export function toman<Input extends string | number>(options?: CurrencyOptions) {
  return amountAction<Input, number>(options, 0, (value) => value);
}

export function vToman(options?: CurrencyOptions) {
  return v.pipe(amountInput(options), toman<string | number>(options));
}
export const rial = toman;
export const vRial = vToman;

export function currencyRich<Input extends string | number>(options?: CurrencyOptions) {
  return amountAction<Input, CurrencyInfo>(options, Number.MIN_SAFE_INTEGER, (value) => ({
    value,
    formatted: formatCurrency(value),
    text: numberToText(value),
  }));
}

export function vCurrencyRich(options?: CurrencyOptions) {
  return v.pipe(amountInput(options), currencyRich<string | number>(options));
}
