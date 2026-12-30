import { stringRule } from '../shared/actions.ts';
import { isBillIdValid, isPaymentId, isPaymentIdValid } from './rules.ts';
import * as v from 'valibot';
import { getMessage, type BaseOptions } from '../shared/messages.ts';

const billIdRule = /* @__PURE__ */ stringRule('billId', isBillIdValid);

export function billId(options?: BaseOptions) {
  return billIdRule.action(options);
}

export function vBillId(options?: BaseOptions) {
  return billIdRule.schema(options);
}

const paymentIdRule = /* @__PURE__ */ stringRule('paymentId', isPaymentId);

export function paymentId(options?: BaseOptions) {
  return paymentIdRule.action(options);
}

export function vPaymentId(options?: BaseOptions) {
  return paymentIdRule.schema(options);
}

export function vBillPayment(options?: BaseOptions) {
  return v.pipe(
    v.object({ billId: vBillId(options), paymentId: vPaymentId(options) }),
    v.forward(
      v.partialCheck(
        [['billId'], ['paymentId']],
        ({ paymentId, billId }) => !isBillIdValid(billId) || isPaymentIdValid(paymentId, billId),
        getMessage('paymentId', options),
      ),
      ['paymentId'],
    ),
  );
}
