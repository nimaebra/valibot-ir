import * as v from 'valibot';
import { getMessage, type BaseOptions } from '../shared/messages.ts';
import { stringRule } from '../shared/actions.ts';
import {
  checkJalaliDate,
  isJalaliDate,
  jalaliToGregorian,
  type JalaliDateValidationOptions,
} from './rules.ts';

/** Options for `jalaliDate` and `vJalaliDate`. */
export type JalaliDateOptions = BaseOptions & JalaliDateValidationOptions;

const jalaliDateRule = /* @__PURE__ */ stringRule<JalaliDateOptions>('date', isJalaliDate);

export function jalaliDate(
  options?: JalaliDateOptions,
): v.RawCheckAction<string> | ReturnType<typeof jalaliDateRule.action> {
  if (options?.min === undefined && options?.max === undefined) {
    return jalaliDateRule.action(options);
  }
  return v.rawCheck<string>(({ dataset, addIssue }) => {
    const value = dataset.value;
    if (typeof value !== 'string') return;
    const errorKey = checkJalaliDate(value, options);
    if (errorKey !== null) {
      addIssue({ message: getMessage(errorKey, options) });
    }
  });
}

export function vJalaliDate(options?: JalaliDateOptions) {
  if (options?.min === undefined && options?.max === undefined) {
    return jalaliDateRule.schema(options);
  }
  return v.pipe(v.string(getMessage('date', options)), jalaliDate(options));
}

/** Pipeline transform validating a Jalali date string and returning a UTC `Date`. */
export function toGregorianDate(options?: BaseOptions) {
  return v.rawTransform<string, Date>(({ dataset, addIssue, NEVER }) => {
    const gregorian = jalaliToGregorian(dataset.value);
    if (!gregorian) {
      addIssue({ message: getMessage('date', options) });
      return NEVER;
    }
    return new Date(Date.UTC(gregorian.year, gregorian.month - 1, gregorian.day));
  });
}
