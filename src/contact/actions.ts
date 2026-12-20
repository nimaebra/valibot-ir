import { stringRule } from '../shared/actions.ts';
import { isIranianMobile, isPostalCode, isLandline } from './rules.ts';
import type { BaseOptions } from '../shared/messages.ts';

export interface MobileOptions extends BaseOptions {
  strictZero?: boolean | 'optional';
}

const mobileRule = /* @__PURE__ */ stringRule<MobileOptions>('mobile', isIranianMobile);

export function mobile(options?: MobileOptions) {
  return mobileRule.action(options);
}

export function vMobile(options?: MobileOptions) {
  return mobileRule.schema(options);
}

const postalCodeRule = /* @__PURE__ */ stringRule('postalCode', isPostalCode);

export function postalCode(options?: BaseOptions) {
  return postalCodeRule.action(options);
}

export function vPostalCode(options?: BaseOptions) {
  return postalCodeRule.schema(options);
}

const landlineRule = /* @__PURE__ */ stringRule('landline', isLandline);

export function landline(options?: BaseOptions) {
  return landlineRule.action(options);
}

export function vLandline(options?: BaseOptions) {
  return landlineRule.schema(options);
}
