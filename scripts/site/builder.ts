import * as v from 'valibot';
import * as ir from '../../src/index.ts';
import { rules, sample, type Rule } from './catalog.ts';
import { configure, objectSchema, type Factory } from './configuration.ts';
import { readSettings } from './controls.ts';
import { enableCopy } from './copy.ts';
import { optionFields, validatorOptions } from './explorer.ts';
import { highlight } from './snippets.ts';

export function startBuilder() {
  enableCopy();
  const fa = document.documentElement.lang === 'fa';
  const home = fa ? '/fa/' : '/';
  const t = (en: string, persian: string) => (fa ? persian : en);
  const rows = document.querySelector<HTMLElement>('#rows')!;
  const add = document.querySelector<HTMLButtonElement>('#add')!;
  const copy = document.querySelector<HTMLButtonElement>('[data-copy]')!;
  const code = document.querySelector<HTMLElement>('#snippet')!;
  const status = document.querySelector<HTMLElement>('#result')!;
  const output = document.querySelector<HTMLElement>('#parsed')!;
  const lookup = (name: string) => rules.find((rule) => rule.schema === name)!;
  let nextId = 0;

  function refresh() {
    const columns = Array.from(rows.querySelectorAll('fieldset'));
    const keys = columns.map((row) => row.querySelector<HTMLInputElement>('.key')!.value.trim());
    const fields = columns.map((row, index) => {
      const key = keys[index]!;
      const name = row.querySelector('select')!.value;
      const { options, normalize, invalid } = readSettings(
        row.querySelector('details')!,
        name,
        row.id,
      );
      const keyError =
        !key || Object.hasOwn(Object.prototype, key)
          ? t(
              'Choose a nonempty, non-reserved name.',
              'نام فیلد را وارد کنید و از نام‌های رزروشده استفاده نکنید.',
            )
          : keys.indexOf(key) !== keys.lastIndexOf(key)
            ? t('Field names must be unique.', 'نام فیلد تکراری است.')
            : '';
      row.querySelector('.key')!.setAttribute('aria-invalid', String(!!keyError));
      const error =
        keyError || (invalid ? t('Check the amount limits.', 'بازهٔ مبلغ را بررسی کنید.') : '');
      const value = row.querySelector<HTMLInputElement>('.value')!.value;
      const bill = row.querySelector<HTMLInputElement>('.bill');
      const input = bill ? { billId: bill.value, paymentId: value } : value;
      row.querySelector('button')!.disabled = columns.length === 1;
      return { row, key, error, input, name, options, normalize };
    });
    const blocked = fields.some((field) => field.error);
    copy.disabled = blocked;
    const form = blocked
      ? undefined
      : objectSchema(
          fields.map(({ key, name, options, normalize }) => ({
            key,
            config: configure(name, ir[name as keyof typeof ir] as Factory, options, normalize),
          })),
        );
    code.innerHTML = form ? highlight(form.source) : '';
    const result =
      form &&
      v.safeParse(form.schema, Object.fromEntries(fields.map(({ key, input }) => [key, input])));
    for (const { row, key, error } of fields) {
      const issues = result?.issues?.filter((issue) => issue.path?.[0].key === key) ?? [];
      row.querySelector('.error')!.textContent =
        error || issues.map((issue) => issue.message).join(' ');
      for (const input of row.querySelectorAll('.bill,.value')) {
        const invalid = issues.some(
          (issue) => (issue.path?.[1]?.key === 'billId') === input.classList.contains('bill'),
        );
        input.setAttribute('aria-invalid', String(invalid));
      }
    }
    status.dataset.state = result?.success ? 'valid' : 'invalid';
    status.textContent = blocked
      ? t('Check the field settings.', 'تنظیمات فیلدها را بررسی کنید.')
      : result?.success
        ? t('All fields are valid', 'همهٔ فیلدها معتبرند')
        : t('Check the highlighted fields.', 'فیلدهای مشخص‌شده را بررسی کنید.');
    output.textContent = result?.success ? JSON.stringify(result.output, null, 2) : '—';
  }

  function append(key: string, initial: Rule) {
    const row = document.createElement('fieldset');
    row.id = 'field' + ++nextId + '-';
    const errorId = row.id + 'error';
    row.innerHTML = `<legend>${t('Field', 'فیلد')} ${nextId}</legend>
      <button type="button" class="remove">${t('Remove', 'حذف')}</button>
      <div class="bounds"><label>${t('Field name', 'نام فیلد')}<input class="key" dir="auto" aria-describedby="${errorId}"></label>
      <label>${t('Validator', 'اعتبارسنج')}<select>${validatorOptions(initial, home, (r) => r.schema)}</select></label></div>
      <div class="test"></div><div class="error" id="${errorId}" aria-live="polite"></div>
      <div class="examples"><button type="button">${t('Valid sample', 'نمونهٔ معتبر')}</button><button type="button">${t('Invalid sample', 'نمونهٔ نامعتبر')}</button></div>
      <details><summary>${t('Options', 'تنظیمات')}</summary><div></div></details>`;
    rows.append(row);
    for (const input of row.querySelectorAll('input,select'))
      input.setAttribute('autocomplete', 'off');
    const keyInput = row.querySelector<HTMLInputElement>('.key')!;
    keyInput.value = key;
    const select = row.querySelector('select')!;
    function fill(valid: boolean) {
      const data = sample(lookup(select.value), valid);
      row.querySelector<HTMLInputElement>('.value')!.value =
        typeof data === 'string' ? data : data.paymentId;
      if (typeof data !== 'string')
        row.querySelector<HTMLInputElement>('.bill')!.value = data.billId;
    }
    function choose() {
      const rule = lookup(select.value);
      const pair = rule.schema === 'vBillPayment';
      row.querySelector('.test')!.innerHTML = `
        ${pair ? `<label>${t('Bill ID', 'شناسه قبض')}<input class="bill" dir="ltr" autocomplete="off" aria-describedby="${errorId}"></label>` : ''}
        <label>${pair ? t('Payment ID', 'شناسه پرداخت') : t('Test value', 'مقدار آزمایشی')}<input class="value" dir="auto" autocomplete="off" spellcheck="false" aria-describedby="${errorId}"></label>`;
      row.querySelector('details div')!.innerHTML = optionFields(rule, home, row.id);
      fill(true);
    }
    choose();
    row.addEventListener('input', (event) => {
      if (event.target === select) choose();
      refresh();
    });
    row.querySelectorAll('.examples button').forEach((button, index) =>
      button.addEventListener('click', () => {
        fill(index === 0);
        refresh();
      }),
    );
    row.querySelector('.remove')!.addEventListener('click', () => {
      row.remove();
      refresh();
      add.focus();
    });
    return keyInput;
  }
  append('phone', lookup('vMobile'));
  append('nationalCode', lookup('vNationalCode'));
  add.addEventListener('click', () => {
    const input = append('field' + (nextId + 1), lookup('vMobile'));
    refresh();
    input.select();
  });
  refresh();
}
