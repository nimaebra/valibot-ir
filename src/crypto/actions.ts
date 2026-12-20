import { stringRule } from '../shared/actions.ts';
import { isCryptoAddress } from './rules.ts';
import type { BaseOptions } from '../shared/messages.ts';

export interface CryptoOptions extends BaseOptions {
  ticker?: 'BTC' | 'TRX' | 'ETH';
}

const cryptoAddressRule = /* @__PURE__ */ stringRule<CryptoOptions>('crypto', (value, options) =>
  isCryptoAddress(value, options?.ticker),
);

export function cryptoAddress(options?: CryptoOptions) {
  return cryptoAddressRule.action(options);
}

export function vCryptoAddress(options?: CryptoOptions) {
  return cryptoAddressRule.schema(options);
}
