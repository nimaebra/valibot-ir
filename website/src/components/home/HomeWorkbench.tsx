import * as React from 'react';
import * as v from 'valibot';
import * as ir from 'valibot-ir';
import { ArrowRightIcon, LockIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { RtlProvider } from '@/components/shared/RtlProvider';
import { CodeBlock } from '@/components/shared/CodeBlock';
import { ValidationResult } from '@/components/shared/ValidationResult';
import { runLookup } from '@/lib/lookup';
import { mobileSnippet } from '@/lib/snippets';
import type { Language } from '@/lib/catalog';

interface HomeWorkbenchProps {
  lang: Language;
  guideUrl: string;
}

type PresetId = 'mobile' | 'national' | 'card' | 'date';

const PRESET_SAMPLES: Record<PresetId, string[]> = {
  mobile: ['۰۹۱۲۱۲۳۴۵۶۷', '+989121234567', '9121234567', '123'],
  national: ['۱۲۳۴۵۶۷۸۹۱', '0084575948', '1111111111', '۱۲۳۴۵۶۷۸۹۲'],
  card: [
    '6274-1219-4006-7465',
    '6037991199512894',
    'IR380570036181016016016101',
    '6274-1219-4006-7466',
  ],
  date: ['۱۴۰۳/۱۲/۳۰', '1404/01/15', '1404.06.31', '۱۴۰۳/۰۷/۳۱'],
};

const PRESET_META: Record<
  PresetId,
  {
    schema: string;
    slug: string;
    filename: string;
    labelEn: string;
    labelFa: string;
    inputEn: string;
    inputFa: string;
  }
> = {
  mobile: {
    schema: 'vMobile',
    slug: 'mobile',
    filename: 'phone.ts',
    labelEn: 'Mobile number',
    labelFa: 'شماره موبایل',
    inputEn: 'Try an Iranian mobile number',
    inputFa: 'یک شماره موبایل ایرانی وارد کنید',
  },
  national: {
    schema: 'vNationalCode',
    slug: 'national-code',
    filename: 'national-code.ts',
    labelEn: 'National code',
    labelFa: 'کد ملی',
    inputEn: 'Try a ten-digit national code',
    inputFa: 'یک کد ملی ده‌رقمی وارد کنید',
  },
  card: {
    schema: 'vFinancial',
    slug: 'financial',
    filename: 'banking.ts',
    labelEn: 'Card or Sheba',
    labelFa: 'کارت یا شبا',
    inputEn: 'Try a bank card or IR Sheba IBAN',
    inputFa: 'شماره کارت یا شبای ایرانی وارد کنید',
  },
  date: {
    schema: 'vJalaliDate',
    slug: 'jalali-date',
    filename: 'jalali-date.ts',
    labelEn: 'Jalali date',
    labelFa: 'تاریخ شمسی',
    inputEn: 'Try a Solar Hijri date',
    inputFa: 'یک تاریخ شمسی وارد کنید',
  },
};

export function HomeWorkbench({ lang, guideUrl }: HomeWorkbenchProps) {
  const fa = lang === 'fa';
  const [preset, setPreset] = React.useState<PresetId>('mobile');
  const [values, setValues] = React.useState<Record<PresetId, string>>({
    mobile: '۰۹۱۲۱۲۳۴۵۶۷',
    national: '۱۲۳۴۵۶۷۸۹۱',
    card: '6274-1219-4006-7465',
    date: '۱۴۰۳/۱۲/۳۰',
  });
  const [format, setFormat] = React.useState<'any' | 'local' | 'short'>('any');
  const [normalize, setNormalize] = React.useState(true);

  const activeValue = values[preset];
  const meta = PRESET_META[preset];

  function updateValue(next: string) {
    setValues((prev) => ({ ...prev, [preset]: next }));
  }

  const evaluation = React.useMemo(() => {
    const empty = activeValue === '';
    if (preset === 'mobile') {
      const strictZero = format === 'local' ? true : format === 'short' ? false : 'optional';
      const rule = ir.mobile({ strictZero, locale: lang });
      const schema = normalize
        ? v.pipe(v.string(), ir.normalizeDigits(), rule)
        : v.pipe(v.string(), rule);
      const res = v.safeParse(schema, activeValue);
      return {
        state: empty ? ('empty' as const) : res.success ? ('valid' as const) : ('invalid' as const),
        message: empty
          ? fa
            ? 'یک شماره موبایل وارد کنید.'
            : 'Enter a mobile number.'
          : res.success
            ? fa
              ? 'شماره معتبر است.'
              : 'Valid mobile number.'
            : res.issues[0].message,
        output: res.success ? res.output : undefined,
        lookup: res.success ? runLookup('vMobile', activeValue, lang) : [],
        code: mobileSnippet(lang, format, normalize),
      };
    }

    const actionName =
      preset === 'national' ? 'nationalCode' : preset === 'card' ? 'financial' : 'jalaliDate';
    const actionFn =
      preset === 'national'
        ? ir.nationalCode({ locale: lang })
        : preset === 'card'
          ? ir.financial({ locale: lang })
          : ir.jalaliDate({ locale: lang });
    const baseSchema =
      preset === 'national'
        ? ir.vNationalCode({ locale: lang })
        : preset === 'card'
          ? ir.vFinancial({ locale: lang })
          : ir.vJalaliDate({ locale: lang });
    const schema = normalize ? v.pipe(v.string(), ir.normalizeDigits(), actionFn) : baseSchema;
    const res = v.safeParse(schema, activeValue);
    const fnName = normalize ? actionName : meta.schema;
    const codeLines = [
      "import * as v from 'valibot';",
      `import { ${fnName}${normalize ? ', normalizeDigits' : ''} } from 'valibot-ir';`,
      '',
      normalize
        ? `const schema = v.pipe(\n  v.string(),\n  normalizeDigits(),\n  ${fnName}(${fa ? '' : "{ locale: 'en' }"}),\n);`
        : `const schema = ${fnName}(${fa ? '' : "{ locale: 'en' }"});`,
      '',
      `v.safeParse(schema, ${JSON.stringify(activeValue)});`,
    ];
    return {
      state: empty ? ('empty' as const) : res.success ? ('valid' as const) : ('invalid' as const),
      message: empty
        ? fa
          ? 'مقدار موردنظر را وارد کنید.'
          : 'Enter a value to validate.'
        : res.success
          ? fa
            ? 'مقدار معتبر است.'
            : 'Valid input.'
          : res.issues[0].message,
      output: res.success ? res.output : undefined,
      lookup: res.success ? runLookup(meta.schema, activeValue, lang) : [],
      code: codeLines.join('\n'),
    };
  }, [activeValue, format, lang, fa, meta.schema, normalize, preset]);

  return (
    <RtlProvider lang={lang}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3">
        <Card className="gap-0 overflow-hidden shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/40 px-4 py-3 sm:px-6">
            <Tabs value={preset} onValueChange={(next) => setPreset(next as PresetId)}>
              <TabsList aria-label={fa ? 'انتخاب اعتبارسنج' : 'Select validator'}>
                {(Object.keys(PRESET_META) as PresetId[]).map((id) => (
                  <TabsTrigger key={id} value={id}>
                    {fa ? PRESET_META[id].labelFa : PRESET_META[id].labelEn}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <a
              href={`${guideUrl}${meta.slug}/`}
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              <span>{fa ? 'قالب‌ها و تنظیمات کامل' : 'Formats & options'}</span>
              <ArrowRightIcon className="hover-nudge size-4 rtl:rotate-180" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col gap-5 p-5 sm:p-6 lg:col-span-6">
              <Field data-invalid={evaluation.state === 'invalid' || undefined}>
                <FieldLabel htmlFor="home-workbench-input">
                  {fa ? meta.inputFa : meta.inputEn}
                </FieldLabel>
                <Input
                  id="home-workbench-input"
                  dir="ltr"
                  autoComplete="off"
                  spellCheck={false}
                  value={activeValue}
                  aria-invalid={evaluation.state === 'invalid'}
                  onChange={(e) => updateValue(e.target.value)}
                  className="h-11 font-mono text-base"
                />
              </Field>

              <div className="flex flex-wrap gap-1.5">
                {PRESET_SAMPLES[preset].map((sampleVal) => (
                  <Button
                    key={sampleVal}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => updateValue(sampleVal)}
                    className="h-7 px-2.5 font-mono text-xs"
                  >
                    <span dir="ltr">{sampleVal}</span>
                  </Button>
                ))}
              </div>

              {preset === 'mobile' && (
                <Field>
                  <FieldLabel>{fa ? 'قالب مجاز شماره' : 'Accepted format'}</FieldLabel>
                  <ToggleGroup
                    type="single"
                    value={format}
                    onValueChange={(val) => {
                      if (val === 'any' || val === 'local' || val === 'short') setFormat(val);
                    }}
                    aria-label={fa ? 'قالب مجاز شماره' : 'Accepted format'}
                  >
                    <ToggleGroupItem value="any">
                      {fa ? 'همهٔ قالب‌ها' : 'All formats'}
                    </ToggleGroupItem>
                    <ToggleGroupItem value="local">
                      {fa ? 'با صفر اول' : 'Leading zero'}
                    </ToggleGroupItem>
                    <ToggleGroupItem value="short">{fa ? 'ده رقم' : 'Ten digits'}</ToggleGroupItem>
                  </ToggleGroup>
                </Field>
              )}

              <Field
                orientation="horizontal"
                className="rounded-lg border bg-muted/40 px-3.5 py-2.5"
              >
                <FieldLabel htmlFor="home-workbench-normalize" className="cursor-pointer">
                  {fa ? 'تبدیل رقم‌ها به انگلیسی' : 'Convert digits to English'}
                </FieldLabel>
                <Switch
                  id="home-workbench-normalize"
                  checked={normalize}
                  onCheckedChange={setNormalize}
                />
              </Field>

              <ValidationResult
                state={evaluation.state}
                message={evaluation.message}
                output={evaluation.output}
                lookupRows={evaluation.lookup}
                lang={lang}
              />
            </div>

            <div className="flex min-w-0 flex-col border-t bg-code-bg lg:col-span-6 lg:border-t-0 lg:border-s">
              <CodeBlock
                code={evaluation.code}
                filename={meta.filename}
                lang={lang}
                borderless
                className="flex-1"
              />
            </div>
          </div>
        </Card>

        <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
          <LockIcon className="size-3.5 shrink-0" />
          <span>
            {fa
              ? 'ورودی شما فقط در همین مرورگر بررسی می‌شود و به هیچ سروری ارسال نمی‌شود.'
              : 'Your input stays in this browser. No network requests are made.'}
          </span>
        </p>
      </div>
    </RtlProvider>
  );
}
