import type { BaseOptions } from '../shared/messages.ts';
import { stringRule } from '../shared/actions.ts';
import {
  isCardNumber,
  isSheba,
  isFinancialValue,
  isSayadId,
  type SayadIdValidationOptions,
} from './rules.ts';

/** Options for `sayadId` and `vSayadId`. */
export type SayadIdOptions = BaseOptions & SayadIdValidationOptions;

const cardNumberRule = /* @__PURE__ */ stringRule('cardNumber', isCardNumber);

export function cardNumber(options?: BaseOptions) {
  return cardNumberRule.action(options);
}

export function vCardNumber(options?: BaseOptions) {
  return cardNumberRule.schema(options);
}

const shebaRule = /* @__PURE__ */ stringRule('sheba', isSheba);

export function sheba(options?: BaseOptions) {
  return shebaRule.action(options);
}

export function vSheba(options?: BaseOptions) {
  return shebaRule.schema(options);
}

const financialRule = /* @__PURE__ */ stringRule('financial', isFinancialValue);

export function financial(options?: BaseOptions) {
  return financialRule.action(options);
}

export function vFinancial(options?: BaseOptions) {
  return financialRule.schema(options);
}

const sayadIdRule = /* @__PURE__ */ stringRule<SayadIdOptions>('sayadId', isSayadId);

export function sayadId(options?: SayadIdOptions) {
  return sayadIdRule.action(options);
}

export function vSayadId(options?: SayadIdOptions) {
  return sayadIdRule.schema(options);
}
