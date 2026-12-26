import * as React from 'react';
import * as v from 'valibot';
import * as ir from 'valibot-ir';
import { LockIcon, RotateCcwIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RtlProvider } from '@/components/shared/RtlProvider';
import { CodeBlock } from '@/components/shared/CodeBlock';
import { ValidationResult } from '@/components/shared/ValidationResult';
import {
  OptionControls,
  defaultSettings,
  parseSettings,
  type RuleSettingsState,
} from './OptionControls';
import {
  action,
  groups,
  playgroundPath,
  ruleBySchema,
  rules,
  slug,
  type Language,
} from '@/lib/catalog';
import { configure, type Factory } from '@/lib/configuration';
import { runLookup } from '@/lib/lookup';

interface ValidatorExplorerProps {
  schemaName: string;
  lang: Language;
  home: string;
}

export function ValidatorExplorer({ schemaName, lang, home }: ValidatorExplorerProps) {
  const fa = lang === 'fa';
  const rule = ruleBySchema(schemaName)!;
  const isPair = schemaName === 'vBillPayment';

  const [value, setValue] = React.useState(rule.valid);
  const [billId, setBillId] = React.useState('7069335002224');
  const [settings, setSettings] = React.useState<RuleSettingsState>(() => defaultSettings(lang));

  const evaluation = React.useMemo(() => {
    const parsed = parseSettings(schemaName, settings);
    if (parsed.invalid) {
      return {
        blocked: true,
        state: 'invalid' as const,
        billInvalid: false,
        fieldInvalid: false,
        message: fa
          ? 'بازهٔ مبلغ را بررسی کنید. حداقل نباید از حداکثر بیشتر باشد و هر دو باید در محدودهٔ امن باشند.'
          : 'Check the amount limits. Minimum must not exceed maximum and both must be in the safe range.',
        output: undefined,
        lookup: [],
        code: '',
      };
    }

    const factory = ir[schemaName as keyof typeof ir] as Factory;
    const actionName = action(rule);
    const actionPair =
      !isPair && actionName in ir
        ? {
            name: actionName,
            factory: ir[actionName as keyof typeof ir] as (options: ir.BaseOptions) => unknown,
          }
        : undefined;
    const configured = configure(schemaName, factory, parsed.options, parsed.normalize, actionPair);
    const input = isPair ? { billId, paymentId: value } : value;
    const res = v.safeParse(configured.schema, input);
    const issue = res.issues?.[0];
    const billInvalid = isPair && issue?.path?.[0]?.key === 'billId';

    return {
      blocked: false,
      state: res.success ? ('valid' as const) : ('invalid' as const),
      billInvalid,
      fieldInvalid: !res.success && !billInvalid,
      message: issue?.message ?? (fa ? 'معتبر است' : 'Valid input'),
      output: res.success ? res.output : undefined,
      lookup: res.success ? runLookup(schemaName, input, lang) : [],
      code: configured.source,
    };
  }, [billId, fa, isPair, lang, schemaName, settings, value]);

  function handleRuleChange(nextSchema: string) {
    const target = ruleBySchema(nextSchema);
    if (target) {
      window.location.assign(home + playgroundPath(target));
    }
  }

  return (
    <RtlProvider lang={lang}>
      <div className="flex flex-col gap-3">
        <Card className="gap-0 overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col gap-6 p-5 sm:p-6 lg:col-span-5">
              <FieldGroup>
                <Field>
                  <div className="flex items-center justify-between gap-2">
                    <FieldLabel>{fa ? 'اعتبارسنج' : 'Validator'}</FieldLabel>
                    <a
                      href={`${home}docs/${slug(rule)}/`}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      {fa ? 'مشاهدهٔ راهنما' : 'View docs'}
                    </a>
                  </div>
                  <Select value={schemaName} onValueChange={handleRuleChange}>
                    <SelectTrigger aria-label={fa ? 'اعتبارسنج' : 'Validator'}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(groups).map(([id, label]) => {
                        const items = rules.filter((r) => r.group === id);
                        if (!items.length) return null;
                        return (
                          <SelectGroup key={id}>
                            <SelectLabel>{fa ? label[1] : label[0]}</SelectLabel>
                            {items.map((item) => (
                              <SelectItem key={item.schema} value={item.schema}>
                                {fa ? item.title[1] : item.title[0]}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </Field>

                {isPair && (
                  <Field data-invalid={evaluation.billInvalid || undefined}>
                    <FieldLabel htmlFor="explorer-bill">{fa ? 'شناسه قبض' : 'Bill ID'}</FieldLabel>
                    <Input
                      id="explorer-bill"
                      dir="ltr"
                      autoComplete="off"
                      value={billId}
                      aria-invalid={evaluation.billInvalid}
                      onChange={(e) => setBillId(e.target.value)}
                      className="font-mono"
                    />
                  </Field>
                )}

                <Field data-invalid={evaluation.fieldInvalid || undefined}>
                  <FieldLabel htmlFor="explorer-value">
                    {isPair ? (fa ? 'شناسه پرداخت' : 'Payment ID') : fa ? 'ورودی' : 'Input'}
                  </FieldLabel>
                  <Input
                    id="explorer-value"
                    dir="auto"
                    autoComplete="off"
                    spellCheck={false}
                    value={value}
                    aria-invalid={evaluation.fieldInvalid}
                    onChange={(e) => setValue(e.target.value)}
                    className="font-mono"
                  />
                </Field>

                <div className="flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (isPair) setBillId('7069335002224');
                      setValue(rule.valid);
                    }}
                  >
                    {fa ? 'نمونهٔ معتبر' : 'Valid sample'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (isPair) setBillId('7069335002224');
                      setValue(rule.invalid);
                    }}
                  >
                    {fa ? 'نمونهٔ نامعتبر' : 'Invalid sample'}
                  </Button>
                </div>
              </FieldGroup>

              <Separator />

              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-foreground">
                    {fa ? 'تنظیمات' : 'Options'}
                  </h2>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSettings(defaultSettings(lang))}
                  >
                    <RotateCcwIcon data-icon="inline-start" />
                    {fa ? 'بازنشانی' : 'Reset'}
                  </Button>
                </div>

                <OptionControls
                  schemaName={schemaName}
                  lang={lang}
                  prefix="explorer"
                  value={settings}
                  onChange={setSettings}
                />
              </div>
            </div>

            <div className="flex min-w-0 flex-col border-t lg:col-span-7 lg:border-t-0 lg:border-s">
              <div className="p-5 sm:p-6">
                <ValidationResult
                  state={evaluation.state}
                  message={evaluation.message}
                  output={evaluation.output}
                  lookupRows={evaluation.lookup}
                  lang={lang}
                />
              </div>
              <div className="flex flex-1 flex-col border-t bg-code-bg">
                <CodeBlock
                  code={evaluation.code}
                  filename="schema.ts"
                  lang={lang}
                  disabled={evaluation.blocked}
                  borderless
                  className="flex-1"
                />
              </div>
            </div>
          </div>
        </Card>

        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <LockIcon className="size-3.5 shrink-0" />
          <span>
            {fa
              ? 'نمونه‌ها بر اساس تنظیمات پیش‌فرض‌اند. ورودی شما فقط در مرورگر می‌ماند و در کد کپی‌شده نمی‌آید.'
              : 'Samples use default settings. Your input stays in this browser and is excluded from copied code.'}
          </span>
        </p>
      </div>
    </RtlProvider>
  );
}
