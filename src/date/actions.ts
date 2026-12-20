import type { BaseOptions } from '../shared/messages.ts';
import { stringRule } from '../shared/actions.ts';
import { isJalaliDate } from './rules.ts';

const jalaliDateRule = /* @__PURE__ */ stringRule('date', isJalaliDate);

export function jalaliDate(options?: BaseOptions) {
  return jalaliDateRule.action(options);
}

export function vJalaliDate(options?: BaseOptions) {
  return jalaliDateRule.schema(options);
}
