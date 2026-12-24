import js from '@eslint/js';
import ts from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig(
  globalIgnores([
    'dist/**',
    'coverage/**',
    'website/dist/**',
    'website/.astro/**',
    'website/pages/**',
    'website/rehearsal/**',
  ]),
  js.configs.recommended,
  {
    files: ['*.ts', 'src/**/*.ts', 'scripts/**/*.ts'],
    extends: [ts.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
);
