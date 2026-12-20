import type { BaseOptions } from '../shared/messages.ts';
import { stringRule } from '../shared/actions.ts';
import { isMelliCode, isShenaseMelli, isPassport } from './rules.ts';

const nationalCodeRule = /* @__PURE__ */ stringRule('melliCode', isMelliCode);

export function nationalCode(options?: BaseOptions) {
  return nationalCodeRule.action(options);
}

export function vNationalCode(options?: BaseOptions) {
  return nationalCodeRule.schema(options);
}

const legalEntityIdRule = /* @__PURE__ */ stringRule('shenaseMelli', isShenaseMelli);

export function legalEntityId(options?: BaseOptions) {
  return legalEntityIdRule.action(options);
}

export function vLegalEntityId(options?: BaseOptions) {
  return legalEntityIdRule.schema(options);
}

const passportRule = /* @__PURE__ */ stringRule('passport', isPassport);

export function passport(options?: BaseOptions) {
  return passportRule.action(options);
}

export function vPassport(options?: BaseOptions) {
  return passportRule.schema(options);
}
