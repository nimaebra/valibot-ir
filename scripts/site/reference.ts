import { playgroundPath } from './explorer.ts';
import { highlight } from './snippets.ts';
import { describeHelper } from './helpers.ts';
import { action, groups, rules, sample, slug, type Rule, type Translation } from './catalog.ts';

type Translate = (...pair: Translation) => string;

export function snippet(rule: Rule, locale: 'en' | 'fa') {
  const input = JSON.stringify(sample(rule, true), null, 2);
  return [
    "import * as v from 'valibot';",
    'import { ' + rule.schema + " } from 'valibot-ir';",
    '',
    'const schema = ' + rule.schema + "({ locale: '" + locale + "' });",
    'const input = ' + input + ';',
    'const result = v.safeParse(schema, input);',
    'if (result.success) {',
    '  console.log(result.output);',
    '} else {',
    '  console.log(result.issues[0].message);',
    '}',
  ].join('\n');
}

function groupList(t: Translate, root: string, active?: Rule) {
  return Object.entries(groups)
    .map(([id, title]) => {
      const items = rules.filter((rule) => rule.group === id);
      if (!items.length) return '';
      return `<section><h2>${t(...title)}</h2>${items
        .map(
          (rule) =>
            `<a href="${root}${slug(rule)}/" ${rule === active ? 'aria-current="page"' : ''}>
       ${t(...rule.title)}${active ? '' : '<code>' + rule.schema + '</code>'}</a>`,
        )
        .join('')}</section>`;
    })
    .join('');
}

export function overview(t: Translate, root: string) {
  return `<article class="overview"><h1>${t('Documentation', 'مستندات')}</h1>
 <p>${t('Choose a field to try its validator and copy a TypeScript example. Use the sample values when testing sensitive fields.', 'برای آزمایش هر اعتبارسنج و کپی کردن نمونه‌کد تایپ‌اسکریپت، فیلد موردنظر را انتخاب کنید. برای اطلاعات حساس از داده‌های نمونه استفاده کنید.')}</p>
 <div class="directory">${groupList(t, root)}</div>
 <h2>${t('Working with Persian input', 'کار با ورودی فارسی')}</h2>
 <p>${t('Use strings to keep leading zeros. Convert Persian and Arabic digits with <code>toEnglishDigits(value)</code> or the <code>normalizeDigits()</code> pipeline action.', 'برای حفظ صفرهای اول از رشته استفاده کنید. برای تبدیل رقم‌های فارسی و عربی به انگلیسی از <code>toEnglishDigits(value)</code> یا در زنجیره از <code>normalizeDigits()</code> استفاده کنید.')}</p>
 <p>${t('To also convert Arabic kaf and yeh, use <code>verifyAndNormalize(value)</code> or <code>normalizeText()</code>. Wrap a schema in <code>preprocessNumber(schema)</code> to apply this conversion to string inputs before parsing. It does not cast strings to numbers.', 'برای تبدیل کاف و یای عربی به فارسی در کنار رقم‌ها، از <code>verifyAndNormalize(value)</code> یا <code>normalizeText()</code> استفاده کنید. با <code>preprocessNumber(schema)</code> همین تبدیل پیش از اعتبارسنجی روی رشته‌ها انجام می‌شود. نوع داده از رشته به عدد تغییر نمی‌کند.')}</p>
 </article>`;
}

function options(rule: Rule, t: Translate) {
  if (rule.group === 'amounts')
    return t(
      'Set inclusive <code>min</code> and <code>max</code> limits. The default minimum is zero for rial and toman. Absolute values cannot exceed <code>Number.MAX_SAFE_INTEGER</code>.',
      'حداقل و حداکثر را با <code>min</code> و <code>max</code> مشخص کنید. خود این دو مقدار هم مجازند. حداقل پیش‌فرض برای ریال و تومان صفر است. قدر مطلق مبلغ نباید از <code>Number.MAX_SAFE_INTEGER</code> بیشتر شود.',
    );
  if (rule.schema === 'vCryptoAddress')
    return t(
      "Set <code>ticker</code> to <code>'BTC'</code>, <code>'ETH'</code> or <code>'TRX'</code> to restrict the network. Omit it to accept any supported network.",
      "برای انتخاب شبکه، مقدار <code>ticker</code> را روی <code>'BTC'</code>، <code>'ETH'</code> یا <code>'TRX'</code> بگذارید. بدون این گزینه هر سه شبکه مجازند.",
    );
  if (rule.schema === 'vPersianText')
    return t(
      'Enable <code>allowDigits</code> or <code>allowPunctuation</code> independently. Both default to false.',
      'برای پذیرش رقم‌ها <code>allowDigits</code> و برای نشانه‌گذاری <code>allowPunctuation</code> را فعال کنید. هر دو در حالت پیش‌فرض غیرفعال‌اند.',
    );
  return '';
}

function api(rule: Rule, t: Translate) {
  const paired = rule.schema === 'vBillPayment';
  const amount = rule.group === 'amounts';
  const output = paired
    ? '{ billId: string, paymentId: string }'
    : amount
      ? rule.schema === 'vCurrencyRich'
        ? '{ value: number, formatted: string, text: string }'
        : 'number'
      : 'string';
  const helpers = rule.helpers.map((name) => describeHelper(name, paired, t)).join('');
  const extra = options(rule, t);
  return `<h2>${t('API reference', 'راهنمای توابع')}</h2>
 <dl>
 <dt>${t('Schema', 'اسکیما')}</dt><dd><code>${rule.schema}(options?)</code></dd>
 ${paired ? '' : `<dt>${t('Pipeline action', 'قاعدهٔ زنجیره')}</dt><dd><code>${action(rule)}(options?)</code></dd>`}
 <dt>${t('Output', 'خروجی')}</dt><dd><code>${output}</code></dd>
 <dt>${t('Related functions', 'توابع مرتبط')}</dt><dd>${helpers}</dd>
 </dl>
 ${!paired && !amount && rule.schema !== 'vMobile' ? `<p>${t('On success the original string is returned unchanged.', 'در صورت موفقیت، رشتهٔ ورودی بدون تغییر برمی‌گردد.')}</p>` : ''}
 ${rule.helpers.some((name) => name.startsWith('get')) ? `<p>${t('Validate before using lookup results. A lookup can return <code>null</code> or incomplete details. Reference data can change.', 'پیش از استفاده از اطلاعات تکمیلی، ورودی را اعتبارسنجی کنید. نتیجهٔ جست‌وجو ممکن است <code>null</code> یا ناقص باشد. داده‌های مرجع هم ممکن است تغییر کنند.')}</p>` : ''}
 <h2>${t('Options and errors', 'تنظیمات و خطاها')}</h2>
 ${extra ? '<p>' + extra + '</p>' : ''}
 <p>${t("Errors default to Persian. Pass <code>{ locale: 'en' }</code> for English or set <code>message</code> to override the default. Read the first error from <code>result.issues[0].message</code> when parsing fails.", "پیام‌های خطا به‌طور پیش‌فرض فارسی‌اند. برای انگلیسی از <code>{ locale: 'en' }</code> و برای متن دلخواه از <code>message</code> استفاده کنید. اگر اعتبارسنجی ناموفق بود، نخستین خطا را از <code>result.issues[0].message</code> بخوانید.")}</p>`;
}

export function reference(
  rule: Rule,
  t: Translate,
  root: string,
  copy: string,
  mobilePage: string,
  locale: 'en' | 'fa',
) {
  const paired = rule.schema === 'vBillPayment';
  const title = t(...rule.title);
  const menu = groupList(t, root, rule);
  const code = snippet(rule, locale);
  const example = `<h1>${title}</h1>
 <p>${t(...rule.description)}</p>
 <section id="demo" aria-label="${title}">
 <div class="form"><h2>${t('Try it live', 'آزمایش آنلاین')}</h2>
 ${paired ? `<label for="bill">${t('Bill ID', 'شناسه قبض')}</label><input id="bill" dir="ltr" autocomplete="off" value="7069335002224" aria-describedby="result">` : ''}
 <label for="value">${paired ? t('Payment ID', 'شناسه پرداخت') : title}</label>
 <input id="value" dir="auto" autocomplete="off" spellcheck="false" aria-describedby="result" value="${rule.valid}">
 <div id="result" role="status"></div>
 <div class="examples"><button data-sample="${rule.valid}">${t('Valid example', 'نمونهٔ معتبر')}</button><button data-sample="${rule.invalid}">${t('Invalid example', 'نمونهٔ نامعتبر')}</button></div>
 <div class="output">${t('Parsed output', 'خروجی')}<pre dir="ltr" id="parsed"></pre></div>
 </div>
 <div class="code"><div class="file"><span dir="ltr">${slug(rule)}.ts</span>${copy}</div>
 <pre tabindex="0" dir="ltr"><code id="snippet">${highlight(code)}</code></pre>
 </div></section>
 <p class="privacy">${t('Use sample data. Your input stays in this browser and is excluded from copied code.', 'از داده‌های نمونه استفاده کنید. ورودی فقط در مرورگر شما بررسی می‌شود و در کد کپی‌شده نمی‌آید.')}</p>`;
  return `<div class="docs-layout">
 <a class="skip-demo" href="#${rule.schema === 'vMobile' ? 'phone' : paired ? 'bill' : 'value'}">${t('Skip to live example', 'رفتن به نمونهٔ تعاملی')}</a>
 <aside><a class="index-link" href="${root}">${t('All validators', 'همهٔ اعتبارسنج‌ها')}</a>${menu}</aside>
 <article><div class="doc-links"><a class="details" href="${root}">${t('Documentation', 'مستندات')}</a>
 <a class="details" href="${root.replace(/docs\/$/, '') + playgroundPath(rule)}">${t('Open in playground', 'باز کردن آزمایشگاه')}</a></div>
 ${rule.schema === 'vMobile' ? mobilePage : example}
 ${api(rule, t)}
 </article></div>`;
}
