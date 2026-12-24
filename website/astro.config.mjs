import { env } from 'node:process';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

const base = env.SITE_BASE || '/';
const outDir = env.SITE_OUT || './dist';
const valibotIrEntry = env.VALIBOT_IR_ENTRY;

export default defineConfig({
  site: 'https://nimaebra.github.io',
  base,
  outDir,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    resolve: valibotIrEntry
      ? {
          alias: {
            'valibot-ir': valibotIrEntry,
          },
        }
      : undefined,
  },
});
