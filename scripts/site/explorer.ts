import { groups, rules, slug, type Rule, type Translation } from './catalog.ts';

export const playgroundPath = (rule: Rule) =>
  'playground/' + (rule.schema === 'vMobile' ? '' : slug(rule) + '/');

export function explorer(rule: Rule, home: string, copy: string) {
  const t = (...pair: Translation) => pair[home.endsWith('/fa/') ? 1 : 0];
  const pair = rule.schema === 'vBillPayment';
  const select = validatorOptions(rule, home, (r) => home + playgroundPath(r));
  return `<article class="explorer">
 <h1>${t('Validator explorer', 'آزمایش اعتبارسنج‌ها')}</h1>
 <p>${t('Choose a validator, try a sample and copy the configured schema.', 'یک اعتبارسنج انتخاب کنید، ورودی را تغییر دهید و اسکیمای دلخواهتان را کپی کنید.')}</p>
 <div class="workspace">
 <div class="lab">
 <div class="picker"><label for="rule">${t('Validator', 'اعتبارسنج')}</label>
 <a href="${home}docs/${slug(rule)}/">${t('View docs', 'راهنما')}</a></div>
 <select id="rule" autocomplete="off">${select}</select>
 <div id="fields">
 ${pair ? `<label for="bill">${t('Bill ID', 'شناسه قبض')}</label><input id="bill" value="7069335002224" dir="ltr" autocomplete="off" aria-describedby="result">` : ''}
 <label for="value">${pair ? t('Payment ID', 'شناسه پرداخت') : t('Input', 'ورودی')}</label>
 <input id="value" value="${rule.valid}" dir="auto" autocomplete="off" spellcheck="false" aria-describedby="result">
 <div class="examples"><button data-sample="${rule.valid}">${t('Valid sample', 'نمونهٔ معتبر')}</button><button data-sample="${rule.invalid}">${t('Invalid sample', 'نمونهٔ نامعتبر')}</button></div>
 </div>
 <form id="settings" autocomplete="off">
 <div class="picker"><h2>${t('Options', 'تنظیمات')}</h2><button type="reset">${t('Reset', 'بازنشانی')}</button></div>
 ${optionFields(rule, home)}
 </form></div>
 <div class="inspector">
 <section class="response"><div id="result" role="status"></div>
 <h2>${t('Parsed output', 'خروجی')}</h2><pre id="parsed" dir="ltr"></pre></section>
 <div class="code"><div class="file"><span dir="ltr">schema.ts</span>${copy}</div>
 <pre tabindex="0" dir="ltr"><code id="snippet"></code></pre></div>
 </div></div>
 <p class="privacy">${t('Samples use the default settings. Your input stays in the browser and is excluded from copied code.', 'نمونه‌ها بر اساس تنظیمات پیش‌فرض‌اند. ورودی شما فقط در مرورگر می‌ماند و در کد کپی‌شده نمی‌آید.')}</p>
 </article>`;
}

export function validatorOptions(rule: Rule, home: string, value: (r: Rule) => string) {
  const t = (...pair: Translation) => pair[home.endsWith('/fa/') ? 1 : 0];
  return Object.entries(groups)
    .map(([id, label]) => {
      const items = rules.filter((r) => r.group === id);
      if (!items.length) return '';
      return `<optgroup label="${t(...label)}">${items.map((r) => `<option value="${value(r)}" ${r === rule ? 'selected' : ''}>${t(...r.title)}</option>`).join('')}</optgroup>`;
    })
    .join('');
}
export function optionFields(rule: Rule, home: string, prefix = '') {
  const t = (...pair: Translation) => pair[home.endsWith('/fa/') ? 1 : 0];
  const pair = rule.schema === 'vBillPayment';
  const amount = rule.group === 'amounts';
  const checkbox = (id: string, label: string) =>
    `<label class="toggle"><input id="${prefix}${id}" type="checkbox">${label}</label>`;
  return ` ${rule.schema === 'vMobile' ? `<label>${t('Accepted format', 'قالب مجاز')}<select id="${prefix}prefix"><option value="">${t('All formats', 'همهٔ قالب‌ها')}</option><option value="true">${t('Leading zero required', 'با صفر اول')}</option><option value="false">${t('Ten digits only', 'ده رقم بدون صفر')}</option></select></label>` : ''}
 ${rule.schema === 'vCryptoAddress' ? `<label>${t('Network', 'شبکه')}<select id="${prefix}ticker"><option value="">${t('All networks', 'همهٔ شبکه‌ها')}</option><option>BTC</option><option>ETH</option><option>TRX</option></select></label>` : ''}
 ${amount ? `<div class="bounds"><label>${t('Minimum', 'حداقل')}<input type="number" step="any" id="${prefix}min" dir="ltr" placeholder="${rule.schema === 'vCurrencyRich' ? '−MAX_SAFE_INTEGER' : '0'}"></label><label>${t('Maximum', 'حداکثر')}<input type="number" step="any" id="${prefix}max" dir="ltr" placeholder="MAX_SAFE_INTEGER"></label></div>` : ''}
 ${rule.schema === 'vPersianText' ? checkbox('allowDigits', t('Allow digits', 'پذیرش رقم‌ها')) + checkbox('allowPunctuation', t('Allow punctuation', 'پذیرش نشانه‌های نگارشی')) : ''}
 ${!amount && !pair ? checkbox('normalize', t('Convert digits to English', 'تبدیل رقم‌ها به انگلیسی')) : ''}
 <label>${t('Error language', 'زبان پیام خطا')}<select id="${prefix}locale"><option value="en" ${!home.endsWith('/fa/') ? 'selected' : ''}>English</option><option value="fa" ${home.endsWith('/fa/') ? 'selected' : ''}>فارسی</option></select></label>
`;
}
