import { stringRule } from '../shared/actions.ts';
import {
  isIranianMobile,
  isPostalCode,
  isLandline,
  isTrackingCode,
  type MobileValidationOptions,
  type PostalCodeValidationOptions,
  type LandlineValidationOptions,
  type TrackingCodeValidationOptions,
} from './rules.ts';
import type { BaseOptions } from '../shared/messages.ts';

/** Options for `mobile` and `vMobile`. */
export type MobileOptions = BaseOptions & MobileValidationOptions;

/** Options for `postalCode` and `vPostalCode`. */
export type PostalCodeOptions = BaseOptions & PostalCodeValidationOptions;

/** Options for `landline` and `vLandline`. */
export type LandlineOptions = BaseOptions & LandlineValidationOptions;

/** Options for `trackingCode` and `vTrackingCode`. */
export type TrackingCodeOptions = BaseOptions & TrackingCodeValidationOptions;

const mobileRule = /* @__PURE__ */ stringRule<MobileOptions>('mobile', isIranianMobile);

export function mobile(options?: MobileOptions) {
  return mobileRule.action(options);
}

export function vMobile(options?: MobileOptions) {
  return mobileRule.schema(options);
}

const postalCodeRule = /* @__PURE__ */ stringRule<PostalCodeOptions>('postalCode', isPostalCode);

export function postalCode(options?: PostalCodeOptions) {
  return postalCodeRule.action(options);
}

export function vPostalCode(options?: PostalCodeOptions) {
  return postalCodeRule.schema(options);
}

const landlineRule = /* @__PURE__ */ stringRule<LandlineOptions>('landline', isLandline);

export function landline(options?: LandlineOptions) {
  return landlineRule.action(options);
}

export function vLandline(options?: LandlineOptions) {
  return landlineRule.schema(options);
}

const trackingCodeRule = /* @__PURE__ */ stringRule<TrackingCodeOptions>(
  'trackingCode',
  isTrackingCode,
);

export function trackingCode(options?: TrackingCodeOptions) {
  return trackingCodeRule.action(options);
}

export function vTrackingCode(options?: TrackingCodeOptions) {
  return trackingCodeRule.schema(options);
}
