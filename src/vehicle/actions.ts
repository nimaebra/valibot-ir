import type { BaseOptions } from '../shared/messages.ts';
import { stringRule } from '../shared/actions.ts';
import { isPlateNumber } from './rules.ts';

const plateNumberRule = /* @__PURE__ */ stringRule('plateNumber', isPlateNumber);

export function plateNumber(options?: BaseOptions) {
  return plateNumberRule.action(options);
}

export function vPlateNumber(options?: BaseOptions) {
  return plateNumberRule.schema(options);
}
