import { CheckCircle2Icon, XCircleIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Language } from '@/lib/catalog';
import type { LookupRow } from '@/lib/lookup';

interface ValidationResultProps {
  state: 'valid' | 'invalid' | 'empty';
  message: string;
  output?: unknown;
  lookupRows?: LookupRow[];
  lang: Language;
  showOutput?: boolean;
  className?: string;
}

export function ValidationResult({
  state,
  message,
  output,
  lookupRows = [],
  lang,
  showOutput = true,
  className,
}: ValidationResultProps) {
  const fa = lang === 'fa';
  const formattedOutput =
    state === 'valid' && output !== undefined
      ? typeof output === 'string'
        ? output
        : JSON.stringify(output, null, 2)
      : '—';

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div
        role="status"
        aria-live="polite"
        data-state={state}
        className={cn(
          'flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-[background-color,border-color,color] duration-150',
          state === 'valid' && 'border-valid-border bg-valid-soft text-valid',
          state === 'invalid' && 'border-destructive-border bg-destructive-soft text-destructive',
          state === 'empty' && 'border-border bg-muted text-muted-foreground',
        )}
      >
        {state === 'valid' && <CheckCircle2Icon className="mt-0.5 size-4 shrink-0" />}
        {state === 'invalid' && <XCircleIcon className="mt-0.5 size-4 shrink-0" />}
        <span className="min-w-0 flex-1">{message}</span>
      </div>

      {showOutput && (
        <div className="flex flex-col gap-2">
          <span className="text-xs leading-relaxed font-medium text-muted-foreground">
            {fa ? 'خروجی پردازش‌شده' : 'Parsed output'}
          </span>
          <pre
            dir="ltr"
            className="min-h-10 overflow-x-auto rounded-lg border bg-muted/60 px-3.5 py-2 font-mono text-sm text-foreground"
          >
            {formattedOutput}
          </pre>
        </div>
      )}

      {state === 'valid' && lookupRows.length > 0 && (
        <dl
          className={cn(
            'grid grid-cols-1 divide-y rounded-lg border bg-card',
            lookupRows.length > 1 &&
              'sm:grid-cols-2 sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse',
          )}
        >
          {lookupRows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3 px-3.5 py-2">
              <dt className="text-xs font-medium text-muted-foreground">{row.label}</dt>
              <dd
                dir={row.ltr ? 'ltr' : undefined}
                className="truncate text-sm font-semibold text-foreground"
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
