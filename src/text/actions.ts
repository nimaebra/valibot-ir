import { stringRule } from '../shared/actions.ts';
import type { BaseOptions } from '../shared/messages.ts';
import { isPersianText, type PersianTextValidationOptions } from './rules.ts';

export type PersianTextOptions = BaseOptions & PersianTextValidationOptions;

const rule = /* @__PURE__ */ stringRule<PersianTextOptions>('persianText', isPersianText);

export function persianText(options?: PersianTextOptions) {
  return rule.action(options);
}

export function vPersianText(options?: PersianTextOptions) {
  return rule.schema(options);
}
