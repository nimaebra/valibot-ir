import * as React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { RtlProvider } from '@/components/shared/RtlProvider';
import { CodeBlock } from '@/components/shared/CodeBlock';
import type { Language } from '@/lib/catalog';

interface InstallTabsProps {
  lang: Language;
  release: boolean;
  repo: string;
}

export function InstallTabs({ lang, release, repo }: InstallTabsProps) {
  const fa = lang === 'fa';
  const [pm, setPm] = React.useState<'pnpm' | 'npm' | 'yarn'>('pnpm');

  if (!release) {
    return (
      <div className="flex flex-col gap-4">
        <p className="max-w-2xl text-base text-muted-foreground">
          {fa
            ? 'برای آزمایش نسخهٔ محلی، بسته را با Node.js 24 و pnpm 11.29.1 بسازید و سپس همراه با نسخهٔ سازگار Valibot در پروژه نصب کنید.'
            : 'Build the local preview with Node.js 24 and pnpm 11.29.1, then install the archive in your project with Valibot 1.x (1.2.0 or later).'}
        </p>
        <CodeBlock
          code={`git clone ${repo}.git\ncd valibot-ir\npnpm install --frozen-lockfile\nnpm pack`}
          filename="terminal"
          lang={lang}
        />
        <CodeBlock
          code='npm install "valibot@^1.2.0" /path/to/valibot-ir-*.tgz'
          filename="project"
          lang={lang}
        />
      </div>
    );
  }

  return (
    <RtlProvider lang={lang}>
      <div className="flex flex-col gap-4">
        <p className="max-w-2xl text-base text-muted-foreground">
          {fa
            ? 'بستهٔ valibot-ir را همراه با نسخهٔ ۱٫۲٫۰ یا جدیدتر از شاخهٔ ۱ کتابخانهٔ Valibot نصب کنید.'
            : 'Install valibot-ir alongside Valibot 1.2.0 or later in the 1.x series.'}
        </p>
        <Tabs value={pm} onValueChange={(v) => setPm(v as typeof pm)}>
          <TabsList>
            <TabsTrigger value="pnpm">pnpm</TabsTrigger>
            <TabsTrigger value="npm">npm</TabsTrigger>
            <TabsTrigger value="yarn">yarn</TabsTrigger>
          </TabsList>
          <TabsContent value="pnpm">
            <CodeBlock
              code='pnpm add valibot-ir "valibot@^1.2.0"'
              filename="terminal"
              lang={lang}
            />
          </TabsContent>
          <TabsContent value="npm">
            <CodeBlock
              code='npm install valibot-ir "valibot@^1.2.0"'
              filename="terminal"
              lang={lang}
            />
          </TabsContent>
          <TabsContent value="yarn">
            <CodeBlock
              code='yarn add valibot-ir "valibot@^1.2.0"'
              filename="terminal"
              lang={lang}
            />
          </TabsContent>
        </Tabs>
      </div>
    </RtlProvider>
  );
}
