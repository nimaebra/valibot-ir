import { describe, it, expect } from 'vitest';
import * as v from 'valibot';
import { isBillIdValid, isPaymentId, isPaymentIdValid, getBillInfo } from './rules.ts';
import { billId, paymentId, vBillId, vBillPayment, vPaymentId } from './actions.ts';

function calcCheck(core: string): number {
  let sum = 0;
  let weight = 2;
  for (let i = core.length - 1; i >= 0; i--) {
    sum += Number(core.charAt(i)) * weight;
    weight++;
    if (weight > 7) weight = 2;
  }
  const rem = sum % 11;
  return rem === 0 || rem === 1 ? 0 : 11 - rem;
}

describe('Bill Validations', () => {
  it('should validate Bill ID correctly across lengths and reject all-zeros', () => {
    expect(isBillIdValid('9006117002129')).toBe(true);
    expect(isBillIdValid('۹۰۰۶۱۱۷۰۰۲۱۲۹')).toBe(true);
    expect(isBillIdValid('٩٠٠٦١١٧٠٠٢١٢٩')).toBe(true);
    // Build valid bill IDs from 6 to 13 digits
    for (let len = 6; len <= 13; len++) {
      const core = '1' + '23456789012'.slice(0, len - 2);
      const valid = core + String(calcCheck(core));
      expect(isBillIdValid(valid)).toBe(true);
    }
    expect(isBillIdValid('000000')).toBe(false);
    expect(isBillIdValid('0000000000000')).toBe(false);
    expect(isBillIdValid('123456')).toBe(false);
    expect(isBillIdValid('12345')).toBe(false); // too short
    expect(isBillIdValid('12345678901234')).toBe(false); // too long
    expect(isBillIdValid('706933500222a')).toBe(false);
  });

  it('should validate Payment ID format and paired checksums', () => {
    expect(isPaymentId('139540469')).toBe(true);
    expect(isPaymentId('۱۳۹۵۴۰۴۶۹')).toBe(true);
    expect(isPaymentId('000000')).toBe(false);
    expect(isPaymentId('')).toBe(false);

    expect(isPaymentIdValid('139540469', '7069335002224')).toBe(true);
    expect(isPaymentIdValid('000000', '7069335002224')).toBe(false);
    expect(isPaymentIdValid('000000', '000000')).toBe(false);
    expect(isPaymentIdValid('139540459', '7069335002224')).toBe(false); // bad check digit 1
    expect(isPaymentIdValid('139540468', '7069335002224')).toBe(false); // bad check digit 2
    expect(isPaymentIdValid('', '7069335002224')).toBe(false);
  });

  it('should calculate Bill Amount, known types, unknown type, and malformed inputs', () => {
    const bill = getBillInfo('7069335002224', '139540469');
    expect(bill?.isValid).toBe(true);
    expect(bill?.type.slug).toBe('electricity');
    expect(bill?.amount).toBe(1395000);
    expect(bill?.formattedAmount).toBe(new Intl.NumberFormat('fa-IR').format(1395000));

    const noPay = getBillInfo('7069335002224');
    expect(noPay?.isValid).toBe(true);
    expect(noPay?.amount).toBe(0);
    expect(noPay?.formattedAmount).toBe('0');

    const unknownType = getBillInfo('12347' + String(calcCheck('12347')));
    expect(unknownType?.type).toMatchObject({ slug: 'unknown', label: 'نامشخص', logo: '' });
    expect(getBillInfo('123')).toBeNull();
    expect(getBillInfo('bad-bill')).toBeNull();

    // Verify all 7 known bill type digits
    const typeSlugs: Record<number, string> = {
      1: 'water',
      2: 'electricity',
      3: 'gas',
      4: 'phone',
      5: 'mobile',
      6: 'municipality',
      9: 'traffic',
    };
    for (const [digit, slug] of Object.entries(typeSlugs)) {
      const core = `12345${digit}`;
      const info = getBillInfo(core + String(calcCheck(core)));
      expect(info?.type.slug).toBe(slug);
    }
  });

  it('should validate Municipality Bill correctly', () => {
    const bill = getBillInfo('4009772300460', '17580479');
    expect(bill?.isValid).toBe(true);
    expect(bill?.type.slug).toBe('municipality');
    expect(bill?.amount).toBe(175000);
  });

  it('should validate Traffic Fine Bill correctly', () => {
    const bill = getBillInfo('9394570000293', '100027530');
    expect(bill?.isValid).toBe(true);
    expect(bill?.type.slug).toBe('traffic');
    expect(bill?.amount).toBe(1000000);
  });

  it('should reject invalid payment ID', () => {
    const bill = getBillInfo('9006117002129', '12345678');
    expect(bill?.isValid).toBe(false);
  });

  it('supports schema and action interfaces with localized and custom messages', () => {
    expect(v.safeParse(vBillId(), '000000').issues?.[0]?.message).toBe('شناسه قبض نامعتبر است');
    expect(v.safeParse(vPaymentId({ locale: 'en' }), '000000').issues?.[0]?.message).toBe(
      'Invalid Payment ID',
    );
    expect(v.is(v.pipe(v.string(), billId()), '7069335002224')).toBe(true);
    expect(v.is(v.pipe(v.string(), paymentId()), '139540469')).toBe(true);

    const paired = vBillPayment({ locale: 'en' });
    const badBill = v.safeParse(paired, { billId: '000000', paymentId: '139540469' });
    expect(badBill.success).toBe(false);
    expect(badBill.issues).toHaveLength(1);
    expect(badBill.issues?.[0]?.path?.[0]?.key).toBe('billId');

    const custom = v.safeParse(vBillPayment({ message: 'pair-err' }), {
      billId: '7069335002224',
      paymentId: '139540468',
    });
    expect(custom.issues?.[0]?.message).toBe('pair-err');
    expect(custom.issues?.[0]?.path?.[0]?.key).toBe('paymentId');
  });
});
