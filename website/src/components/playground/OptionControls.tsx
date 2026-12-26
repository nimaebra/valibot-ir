import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { Language } from '@/lib/catalog';
import type { Options } from '@/lib/configuration';

export interface RuleSettingsState {
  locale: Language;
  strictZero: '' | 'true' | 'false';
  allowSeparators: boolean;
  strict: boolean;
  allowHyphen: boolean;
  allowInternational: boolean;
  ticker: '' | 'BTC' | 'ETH' | 'TRX';
  min: string;
  max: string;
  dateMin: string;
  dateMax: string;
  allowDigits: boolean;
  allowPunctuation: boolean;
  normalize: boolean;
}

export function defaultSettings(lang: Language): RuleSettingsState {
  return {
    locale: lang,
    strictZero: '',
    allowSeparators: false,
    strict: false,
    allowHyphen: false,
    allowInternational: false,
    ticker: '',
    min: '',
    max: '',
    dateMin: '',
    dateMax: '',
    allowDigits: false,
    allowPunctuation: false,
    normalize: false,
  };
}

export function parseSettings(schemaName: string, state: RuleSettingsState) {
  const options: Options = { locale: state.locale };
  if (schemaName === 'vMobile') {
    if (state.strictZero !== '') options.strictZero = state.strictZero === 'true';
    if (state.allowSeparators) options.allowSeparators = true;
  }
  if (schemaName === 'vSayadId' || schemaName === 'vTrackingCode') {
    if (state.allowSeparators) options.allowSeparators = true;
  }
  if (schemaName === 'vPostalCode') {
    if (state.strict) options.strict = true;
    if (state.allowHyphen) options.allowHyphen = true;
  }
  if (schemaName === 'vLandline') {
    if (state.allowInternational) options.allowInternational = true;
    if (state.allowSeparators) options.allowSeparators = true;
  }
  if (schemaName === 'vJalaliDate') {
    if (state.dateMin.trim() !== '') options.min = state.dateMin.trim();
    if (state.dateMax.trim() !== '') options.max = state.dateMax.trim();
  }
  if (schemaName === 'vCryptoAddress' && state.ticker !== '') {
    options.ticker = state.ticker;
  }
  if (schemaName === 'vPersianText') {
    if (state.allowDigits) options.allowDigits = true;
    if (state.allowPunctuation) options.allowPunctuation = true;
  }
  const isAmount =
    schemaName === 'vToman' || schemaName === 'vRial' || schemaName === 'vCurrencyRich';
  const isPair = schemaName === 'vBillPayment';

  let invalid = false;
  if (isAmount) {
    if (state.min.trim() !== '') {
      const n = Number(state.min);
      if (!Number.isFinite(n)) invalid = true;
      else options.min = n;
    }
    if (state.max.trim() !== '') {
      const n = Number(state.max);
      if (!Number.isFinite(n)) invalid = true;
      else options.max = n;
    }
    const minBound =
      typeof options.min === 'number'
        ? options.min
        : schemaName === 'vCurrencyRich'
          ? Number.MIN_SAFE_INTEGER
          : 0;
    const maxBound = typeof options.max === 'number' ? options.max : Number.MAX_SAFE_INTEGER;
    if (
      minBound > maxBound ||
      Math.abs(minBound) > Number.MAX_SAFE_INTEGER ||
      Math.abs(maxBound) > Number.MAX_SAFE_INTEGER
    ) {
      invalid = true;
    }
  }

  return {
    options,
    normalize: !isAmount && !isPair && state.normalize,
    invalid,
  };
}

interface OptionControlsProps {
  schemaName: string;
  lang: Language;
  prefix: string;
  value: RuleSettingsState;
  onChange: (next: RuleSettingsState) => void;
}

export function OptionControls({ schemaName, lang, prefix, value, onChange }: OptionControlsProps) {
  const fa = lang === 'fa';
  const isAmount =
    schemaName === 'vToman' || schemaName === 'vRial' || schemaName === 'vCurrencyRich';
  const isPair = schemaName === 'vBillPayment';
  const hasSeparators =
    schemaName === 'vMobile' ||
    schemaName === 'vLandline' ||
    schemaName === 'vSayadId' ||
    schemaName === 'vTrackingCode';

  const patch = (partial: Partial<RuleSettingsState>) => onChange({ ...value, ...partial });

  return (
    <FieldGroup>
      {schemaName === 'vMobile' && (
        <Field>
          <FieldLabel>{fa ? 'قالب مجاز' : 'Accepted format'}</FieldLabel>
          <ToggleGroup
            type="single"
            value={value.strictZero || 'any'}
            onValueChange={(next) => {
              if (next === 'any') patch({ strictZero: '' });
              else if (next === 'true' || next === 'false') patch({ strictZero: next });
            }}
          >
            <ToggleGroupItem value="any">{fa ? 'همهٔ قالب‌ها' : 'All formats'}</ToggleGroupItem>
            <ToggleGroupItem value="true">{fa ? 'با صفر اول' : 'Leading zero'}</ToggleGroupItem>
            <ToggleGroupItem value="false">{fa ? 'ده رقم' : 'Ten digits'}</ToggleGroupItem>
          </ToggleGroup>
        </Field>
      )}

      {schemaName === 'vPostalCode' && (
        <>
          <Field orientation="horizontal" className="rounded-lg border bg-muted/40 px-3 py-2">
            <FieldLabel htmlFor={`${prefix}-strict`} className="cursor-pointer">
              {fa ? 'قواعد دقیق پست' : 'Strict Iran Post rules'}
            </FieldLabel>
            <Switch
              id={`${prefix}-strict`}
              checked={value.strict}
              onCheckedChange={(checked) => patch({ strict: checked })}
            />
          </Field>
          <Field orientation="horizontal" className="rounded-lg border bg-muted/40 px-3 py-2">
            <FieldLabel htmlFor={`${prefix}-hyphen`} className="cursor-pointer">
              {fa ? 'پذیرش خط تیره' : 'Allow hyphen (5-5)'}
            </FieldLabel>
            <Switch
              id={`${prefix}-hyphen`}
              checked={value.allowHyphen}
              onCheckedChange={(checked) => patch({ allowHyphen: checked })}
            />
          </Field>
        </>
      )}

      {schemaName === 'vLandline' && (
        <Field orientation="horizontal" className="rounded-lg border bg-muted/40 px-3 py-2">
          <FieldLabel htmlFor={`${prefix}-intl`} className="cursor-pointer">
            {fa ? 'پیش‌شمارهٔ بین‌المللی (+98 / 0098)' : 'Allow international (+98 / 0098)'}
          </FieldLabel>
          <Switch
            id={`${prefix}-intl`}
            checked={value.allowInternational}
            onCheckedChange={(checked) => patch({ allowInternational: checked })}
          />
        </Field>
      )}

      {hasSeparators && (
        <Field orientation="horizontal" className="rounded-lg border bg-muted/40 px-3 py-2">
          <FieldLabel htmlFor={`${prefix}-separators`} className="cursor-pointer">
            {fa ? 'پذیرش فاصله و خط تیره' : 'Allow separators'}
          </FieldLabel>
          <Switch
            id={`${prefix}-separators`}
            checked={value.allowSeparators}
            onCheckedChange={(checked) => patch({ allowSeparators: checked })}
          />
        </Field>
      )}

      {schemaName === 'vJalaliDate' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${prefix}-date-min`}>
              {fa ? 'حداقل تاریخ' : 'Min date'}
            </FieldLabel>
            <Input
              id={`${prefix}-date-min`}
              dir="ltr"
              placeholder="1400/01/01"
              value={value.dateMin}
              onChange={(e) => patch({ dateMin: e.target.value })}
              className="font-mono"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${prefix}-date-max`}>
              {fa ? 'حداکثر تاریخ' : 'Max date'}
            </FieldLabel>
            <Input
              id={`${prefix}-date-max`}
              dir="ltr"
              placeholder="1410/12/29"
              value={value.dateMax}
              onChange={(e) => patch({ dateMax: e.target.value })}
              className="font-mono"
            />
          </Field>
        </div>
      )}

      {schemaName === 'vCryptoAddress' && (
        <Field>
          <FieldLabel>{fa ? 'شبکه' : 'Network'}</FieldLabel>
          <ToggleGroup
            type="single"
            value={value.ticker || 'any'}
            onValueChange={(next) => {
              if (next === 'any') patch({ ticker: '' });
              else if (next === 'BTC' || next === 'ETH' || next === 'TRX') patch({ ticker: next });
            }}
          >
            <ToggleGroupItem value="any">{fa ? 'همه' : 'All'}</ToggleGroupItem>
            <ToggleGroupItem value="BTC">BTC</ToggleGroupItem>
            <ToggleGroupItem value="ETH">ETH</ToggleGroupItem>
            <ToggleGroupItem value="TRX">TRX</ToggleGroupItem>
          </ToggleGroup>
        </Field>
      )}

      {isAmount && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${prefix}-min`}>{fa ? 'حداقل' : 'Minimum'}</FieldLabel>
            <Input
              id={`${prefix}-min`}
              type="number"
              step="any"
              dir="ltr"
              placeholder={schemaName === 'vCurrencyRich' ? '-MAX_SAFE_INTEGER' : '0'}
              value={value.min}
              onChange={(e) => patch({ min: e.target.value })}
              className="font-mono"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${prefix}-max`}>{fa ? 'حداکثر' : 'Maximum'}</FieldLabel>
            <Input
              id={`${prefix}-max`}
              type="number"
              step="any"
              dir="ltr"
              placeholder="MAX_SAFE_INTEGER"
              value={value.max}
              onChange={(e) => patch({ max: e.target.value })}
              className="font-mono"
            />
          </Field>
        </div>
      )}

      {schemaName === 'vPersianText' && (
        <>
          <Field orientation="horizontal" className="rounded-lg border bg-muted/40 px-3 py-2">
            <FieldLabel htmlFor={`${prefix}-allow-digits`} className="cursor-pointer">
              {fa ? 'پذیرش رقم‌ها' : 'Allow digits'}
            </FieldLabel>
            <Switch
              id={`${prefix}-allow-digits`}
              checked={value.allowDigits}
              onCheckedChange={(checked) => patch({ allowDigits: checked })}
            />
          </Field>
          <Field orientation="horizontal" className="rounded-lg border bg-muted/40 px-3 py-2">
            <FieldLabel htmlFor={`${prefix}-allow-punct`} className="cursor-pointer">
              {fa ? 'پذیرش نشانه‌های نگارشی' : 'Allow punctuation'}
            </FieldLabel>
            <Switch
              id={`${prefix}-allow-punct`}
              checked={value.allowPunctuation}
              onCheckedChange={(checked) => patch({ allowPunctuation: checked })}
            />
          </Field>
        </>
      )}

      {!isAmount && !isPair && (
        <Field orientation="horizontal" className="rounded-lg border bg-muted/40 px-3 py-2">
          <FieldLabel htmlFor={`${prefix}-normalize`} className="cursor-pointer">
            {fa ? 'تبدیل رقم‌ها به انگلیسی' : 'Convert digits to English'}
          </FieldLabel>
          <Switch
            id={`${prefix}-normalize`}
            checked={value.normalize}
            onCheckedChange={(checked) => patch({ normalize: checked })}
          />
        </Field>
      )}

      <Field>
        <FieldLabel>{fa ? 'زبان پیام خطا' : 'Error language'}</FieldLabel>
        <ToggleGroup
          type="single"
          value={value.locale}
          onValueChange={(next) => {
            if (next === 'en' || next === 'fa') patch({ locale: next });
          }}
        >
          <ToggleGroupItem value="en">English</ToggleGroupItem>
          <ToggleGroupItem value="fa">فارسی</ToggleGroupItem>
        </ToggleGroup>
      </Field>
    </FieldGroup>
  );
}
