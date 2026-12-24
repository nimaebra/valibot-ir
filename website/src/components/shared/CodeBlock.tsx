import * as React from 'react';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { tokenizeCode } from '@/lib/snippets';
import { cn } from '@/lib/utils';
import type { Language } from '@/lib/catalog';

interface CodeBlockProps {
  code: string;
  filename?: string;
  lang: Language;
  disabled?: boolean;
  className?: string;
  borderless?: boolean;
}

export function CodeBlock({
  code,
  filename,
  lang,
  disabled = false,
  className,
  borderless = false,
}: CodeBlockProps) {
  const fa = lang === 'fa';
  const [status, setStatus] = React.useState<'idle' | 'copied' | 'manual'>('idle');
  const timerRef = React.useRef<number | null>(null);
  const codeRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    if (disabled || !code) return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    try {
      await navigator.clipboard.writeText(code);
      setStatus('copied');
    } catch {
      if (codeRef.current) {
        const selection = window.getSelection();
        selection?.selectAllChildren(codeRef.current);
      }
      setStatus('manual');
    }
    timerRef.current = window.setTimeout(() => setStatus('idle'), 2000);
  }

  const tokens = React.useMemo(() => tokenizeCode(code), [code]);

  return (
    <div
      className={cn(
        'flex min-w-0 flex-col bg-code-bg text-code-fg',
        !borderless && 'overflow-hidden rounded-xl border border-code-border',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-code-border px-4 py-2.5">
        <span className="truncate font-mono text-xs text-code-muted" dir="ltr">
          {filename ?? 'example.ts'}
        </span>
        <div className="flex items-center gap-2">
          <span
            role="status"
            aria-live="polite"
            className={cn(
              'text-xs font-medium text-code-muted transition-opacity duration-150',
              status === 'idle' ? 'opacity-0' : 'opacity-100',
            )}
          >
            {status === 'copied'
              ? fa
                ? 'کپی شد'
                : 'Copied'
              : status === 'manual'
                ? fa
                  ? 'دستی کپی کنید'
                  : 'Copy manually'
                : ''}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled || !code}
            onClick={() => void handleCopy()}
            aria-label={fa ? 'کپی کد' : 'Copy code'}
            className="h-7 gap-1.5 px-2 text-xs text-code-muted hover:bg-white/10 hover:text-code-fg disabled:opacity-40"
          >
            {status === 'copied' ? (
              <CheckIcon data-icon="inline-start" className="text-valid" />
            ) : (
              <CopyIcon data-icon="inline-start" />
            )}
            <span>{status === 'copied' ? (fa ? 'کپی شد' : 'Copied') : fa ? 'کپی' : 'Copy'}</span>
          </Button>
        </div>
      </div>
      <pre
        dir="ltr"
        tabIndex={0}
        className="code-scroll overflow-x-auto px-4 py-4 font-mono text-[12.5px] leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-5 sm:text-[13px]"
      >
        <code ref={codeRef} className="block whitespace-pre">
          {tokens.map((tok, i) =>
            tok.kind === 'plain' ? (
              tok.text
            ) : (
              <span key={i} className={`tok-${tok.kind}`}>
                {tok.text}
              </span>
            ),
          )}
        </code>
      </pre>
    </div>
  );
}
