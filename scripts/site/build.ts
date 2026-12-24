import { execFileSync } from 'node:child_process';

const env = {
  ...process.env,
  ASTRO_TELEMETRY_DISABLED: '1',
};

execFileSync(process.execPath, ['scripts/site/verify.ts'], { stdio: 'inherit', env });
execFileSync('pnpm', ['--filter', './website', 'run', 'check'], { stdio: 'inherit', env });
execFileSync('pnpm', ['--filter', './website', 'run', 'build'], {
  stdio: 'inherit',
  env: {
    ...env,
    SITE_BASE: '/',
    SITE_OUT: './dist',
  },
});
