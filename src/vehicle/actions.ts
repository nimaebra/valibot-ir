import type { BaseOptions } from '../shared/messages.ts';
import { stringRule } from '../shared/actions.ts';
import { isMotorcyclePlate, isPlateNumber } from './rules.ts';

const plateNumberRule = /* @__PURE__ */ stringRule('plateNumber', isPlateNumber);

export function plateNumber(options?: BaseOptions) {
  return plateNumberRule.action(options);
}

export function vPlateNumber(options?: BaseOptions) {
  return plateNumberRule.schema(options);
}

const motorcyclePlateRule = /* @__PURE__ */ stringRule('motorcyclePlate', isMotorcyclePlate);

export function motorcyclePlate(options?: BaseOptions) {
  return motorcyclePlateRule.action(options);
}

export function vMotorcyclePlate(options?: BaseOptions) {
  return motorcyclePlateRule.schema(options);
}
