import { configure, type Factory, type Options } from './configuration.ts';
import { mount } from './interactive.ts';
import { highlight } from './snippets.ts';

export function start(name: string, factory: Factory) {
  const picker = document.querySelector<HTMLSelectElement>('#rule')!;
  picker.addEventListener('change', () => location.assign(picker.value));
  const form = document.querySelector<HTMLFormElement>('#settings')!;
  const code = document.querySelector<HTMLElement>('#snippet')!;
  const copy = document.querySelector<HTMLButtonElement>('[data-copy]')!;
  const update = mount(factory({}));
  const fa = document.documentElement.lang === 'fa';
  function refresh() {
    const { options, normalize, invalid } = readSettings(form, name);
    copy.disabled = invalid;
    if (invalid) {
      code.textContent = '';
      update(
        fa
          ? 'بازهٔ مبلغ را بررسی کنید.'
          : 'Check the amount limits. Minimum must not exceed maximum and both must be in the safe range.',
      );
      return;
    }
    const { schema, source } = configure(name, factory, options, normalize);
    code.innerHTML = highlight(source);
    update(schema);
  }
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', refresh);
  form.addEventListener('reset', () => setTimeout(refresh, 0));
  refresh();
}

export function readSettings(form: HTMLElement, name: string, prefixId = '') {
  const input = (key: string) => form.querySelector<HTMLInputElement>('#' + prefixId + key);
  const selection = (key: string) =>
    form.querySelector<HTMLSelectElement>('#' + prefixId + key)?.value;

  const options: Options = { locale: selection('locale') === 'fa' ? 'fa' : 'en' };
  const prefix = selection('prefix');
  if (prefix) options.strictZero = prefix === 'true';
  const ticker = selection('ticker');
  if (ticker === 'BTC' || ticker === 'ETH' || ticker === 'TRX') options.ticker = ticker;
  if (input('allowDigits')?.checked) options.allowDigits = true;
  if (input('allowPunctuation')?.checked) options.allowPunctuation = true;
  for (const key of ['min', 'max'] as const) {
    const limit = input(key);
    if (limit?.value) options[key] = limit.valueAsNumber;
  }
  const minimum = options.min ?? (name === 'vCurrencyRich' ? Number.MIN_SAFE_INTEGER : 0);
  const maximum = options.max ?? Number.MAX_SAFE_INTEGER;
  const invalid =
    !!form.querySelector('input:invalid') ||
    minimum > maximum ||
    Math.abs(minimum) > Number.MAX_SAFE_INTEGER ||
    Math.abs(maximum) > Number.MAX_SAFE_INTEGER;
  return { options, normalize: input('normalize')?.checked ?? false, invalid };
}
