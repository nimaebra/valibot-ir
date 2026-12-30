import { it, expect, expectTypeOf } from 'vitest';
import * as v from 'valibot';
import * as ir from './index.ts';

const cases = [
  [ir.persianText, ir.vPersianText, ir.isPersianText, 'محمد‌رضا'],
  [ir.nationalCode, ir.vNationalCode, ir.isNationalCode, '۱۲۳۴۵۶۷۸۹۱'],
  [ir.legalEntityId, ir.vLegalEntityId, ir.isShenaseMelli, '10100448712'],
  [ir.passport, ir.vPassport, ir.isPassport, 'A12345678'],
  [ir.cardNumber, ir.vCardNumber, ir.isCardNumber, '6274-1219-4006-7465'],
  [ir.sayadId, ir.vSayadId, ir.isSayadId, '1234567890123456'],
  [ir.financial, ir.vFinancial, ir.isFinancialValue, '6274121940067465'],
  [ir.sheba, ir.vSheba, ir.isSheba, 'ir330620000000202901868005'],
  [ir.mobile, ir.vMobile, ir.isIranianMobile, '۰۹١۲۱۲۳۴۵۶۷'],
  [ir.postalCode, ir.vPostalCode, ir.isPostalCode, '1111112345'],
  [ir.landline, ir.vLandline, ir.isLandline, '02112345678'],
  [ir.trackingCode, ir.vTrackingCode, ir.isTrackingCode, '123456789012345678901234'],
  [ir.billId, ir.vBillId, ir.isBillIdValid, '7069335002224'],
  [ir.paymentId, ir.vPaymentId, ir.isPaymentId, '139540469'],
  [ir.jalaliDate, ir.vJalaliDate, ir.isJalaliDate, '۱۴۰۳/۱۲/۳۰'],
  [ir.plateNumber, ir.vPlateNumber, ir.isPlateNumber, '12ب345-11'],
  [ir.motorcyclePlate, ir.vMotorcyclePlate, ir.isMotorcyclePlate, '123-45678'],
  [ir.cryptoAddress, ir.vCryptoAddress, ir.isCryptoAddress, 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'],
] as const;
for (const [action, schema, check, input] of cases) {
  it(action.name + ' agrees across all three interfaces', () => {
    expect(check(input)).toBe(true);
    expect(check('abcdef')).toBe(false);
    for (const validator of [schema(), v.pipe(v.string(), action())]) {
      expect(v.parse(validator, input)).toBe(input);
      expect(v.is(validator, 'abcdef')).toBe(false);
      expect(v.is(validator, 123)).toBe(false);
    }
  });
}
it('preserves leading zeroes and offers explicit normalization', () => {
  const value = '۰۹١۲۱۲۳۴۵۶۷';
  expect(v.parse(v.pipe(v.string(), ir.normalizeDigits(), ir.mobile()), value)).toBe('09121234567');
  expect(v.parse(ir.preprocessNumber(ir.vMobile()), value)).toBe('09121234567');
  expect(v.parse(ir.preprocessNumber(v.number()), 12)).toBe(12);
  expect(v.parse(v.pipe(v.string(), ir.normalizeText()), 'ي ك ۱')).toBe('ی ک 1');
  expect(v.is(ir.vMobile({ strictZero: false }), value)).toBe(false);
  expect(v.is(ir.vMobile({ strictZero: false }), '9121234567')).toBe(true);
  expect(v.is(ir.vMobile(), '+989121234567')).toBe(true);
  expect(v.is(ir.vMobile({ strictZero: true }), '+989121234567')).toBe(false);
});
it('uses Persian by default with local overrides', () => {
  for (const [options, message] of [
    [{}, 'کد ملی نامعتبر است'],
    [{ locale: 'en' }, 'Invalid national code'],
    [{ message: 'Oops' }, 'Oops'],
  ] as const) {
    expect(v.safeParse(ir.vNationalCode(options), 'bad').issues?.[0].message).toBe(message);
  }
});
it('checks both bill and payment and points to payment on mismatch', () => {
  const schema = ir.vBillPayment();
  const billId = '7069335002224';
  expect(v.is(schema, { billId, paymentId: '۱۳۹۵۴۰۴۶۹' })).toBe(true);
  const result = v.safeParse(schema, { billId, paymentId: '139540468' });
  expect(result.issues?.[0].path?.[0].key).toBe('paymentId');
  expect(ir.getBillInfo(billId, '')?.isValid).toBe(false);
  expect(ir.isPaymentIdValid('139540469', '7069335002223')).toBe(false);
});
it('rejects malformed financial identifiers', () => {
  expect(ir.isCardNumber('0000000000000000')).toBe(false);
  expect(ir.isSheba('IR33062X000000202901868005')).toBe(false);
  expect(ir.getBankInfo('603799foo')).toBeNull();
  expect(ir.getBankInfo('603799')?.logo).toMatch(/banks\/melli\.svg$/);
  expect(ir.getMobileOperator('0932')?.logo).toMatch(/taliya\.svg$/);
});
it('infers public inputs and outputs', () => {
  expectTypeOf<v.InferOutput<ReturnType<typeof ir.vNationalCode>>>().toEqualTypeOf<string>();
  expectTypeOf<v.InferInput<ReturnType<typeof ir.vRial>>>().toEqualTypeOf<string | number>();
  expectTypeOf<v.InferOutput<ReturnType<typeof ir.vRial>>>().toEqualTypeOf<number>();
  expectTypeOf<v.InferOutput<ReturnType<typeof ir.vCurrencyRich>>>().toEqualTypeOf<{
    value: number;
    formatted: string;
    text: string;
  }>();
  expectTypeOf<v.InferOutput<ReturnType<typeof ir.vJalaliDate>>>().toEqualTypeOf<string>();
  const rangedDate = ir.vJalaliDate({ min: '1400/01/01' });
  expectTypeOf<v.InferInput<typeof rangedDate>>().toEqualTypeOf<string>();
  expectTypeOf<v.InferOutput<typeof rangedDate>>().toEqualTypeOf<string>();
  const gregorian = v.pipe(v.string(), ir.toGregorianDate());
  expectTypeOf<v.InferInput<typeof gregorian>>().toEqualTypeOf<string>();
  expectTypeOf<v.InferOutput<typeof gregorian>>().toEqualTypeOf<Date>();
  const billPayment = ir.vBillPayment();
  expectTypeOf<v.InferOutput<typeof billPayment>>().toEqualTypeOf<{
    billId: string;
    paymentId: string;
  }>();
  expect(v.is(rangedDate, '1403/01/01')).toBe(true);
  expect(v.parse(gregorian, '1404/01/01')).toBeInstanceOf(Date);
  expect(v.is(billPayment, { billId: '7069335002224', paymentId: '139540469' })).toBe(true);
});
it('recognizes localized digits for address checks without changing the source', () => {
  const trx = 'TR۷NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';
  expect(v.parse(ir.vCryptoAddress({ ticker: 'TRX' }), trx)).toBe(trx);
});
it('supports new transforms and dynamic ErrorMessage callbacks', () => {
  expect(v.parse(ir.normalizeInput(ir.vMobile()), '۰۹۱۲۱۲۳۴۵۶۷')).toBe('09121234567');
  expect(v.parse(v.pipe(v.string(), ir.persianDigits()), '0912')).toBe('۰۹۱۲');
  expect(v.parse(v.pipe(v.string(), ir.normalizePersianText()), '  سَـلام  كريم  ')).toBe(
    'سلام کریم',
  );
  expect(v.parse(v.pipe(v.string(), ir.toGregorianDate()), '1404/01/01').toISOString()).toBe(
    '2025-03-21T00:00:00.000Z',
  );
  const res = v.safeParse(
    ir.vNationalCode({ message: (issue) => `invalid:${String(issue.input)}` }),
    '123',
  );
  expect(res.issues?.[0]?.message).toBe('invalid:123');
});
