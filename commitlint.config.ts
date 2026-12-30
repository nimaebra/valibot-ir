import { env } from 'node:process';
import type { UserConfig } from '@commitlint/types';

export default {
  extends: ['@commitlint/config-conventional'],
  // Local merge and fixup commits are fine, but a squash title must stand alone.
  defaultIgnores: env.GITHUB_EVENT_NAME !== 'pull_request',
} satisfies UserConfig;
