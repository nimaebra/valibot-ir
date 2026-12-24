import * as v from 'valibot';
import { enableCopy } from './copy.ts';

export function mount(initial: v.GenericSchema) {
  enableCopy();
  const fa = document.documentElement.lang === 'fa';
  const field = document.querySelector<HTMLInputElement>('#value')!;
  const bill = document.querySelector<HTMLInputElement>('#bill')!;
  const status = document.querySelector<HTMLElement>('#result')!;
  const output = document.querySelector<HTMLElement>('#parsed')!;

  let schema: v.GenericSchema | string = initial;
  function check() {
    if (typeof schema === 'string') {
      status.dataset.state = 'invalid';
      status.textContent = schema;
      output.textContent = '—';
      field.removeAttribute('aria-invalid');
      return;
    }
    const input = bill ? { billId: bill.value, paymentId: field.value } : field.value;
    const result = v.safeParse(schema, input);
    const issue = result.issues?.[0];
    const billError = issue?.path?.[0].key === 'billId';
    bill?.setAttribute('aria-invalid', String(billError));
    field.setAttribute('aria-invalid', String(!result.success && !billError));
    status.dataset.state = result.success ? 'valid' : 'invalid';
    status.textContent = issue?.message ?? (fa ? 'معتبر است' : 'Valid input');
    output.textContent = result.success ? JSON.stringify(result.output, null, 2) : '—';
  }
  field.addEventListener('input', check);
  bill?.addEventListener('input', check);
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-sample]')) {
    button.addEventListener('click', () => {
      if (bill) bill.value = bill.defaultValue;
      field.value = button.dataset.sample!;
      check();
      field.focus();
    });
  }
  check();
  return (next: v.GenericSchema | string) => {
    schema = next;
    check();
  };
}
