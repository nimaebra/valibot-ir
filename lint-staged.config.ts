import { defineConfig } from 'lint-staged/config';

export default defineConfig({
  '*.ts': ['eslint --no-warn-ignored --fix --max-warnings 0', 'prettier --write'],
  '!(*.ts)': 'prettier --write --ignore-unknown',
});
