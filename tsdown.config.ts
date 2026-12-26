import { defineConfig } from 'tsdown';
export default defineConfig({
  entry: {
    index: 'src/index.ts',
    shared: 'src/shared/index.ts',
    identity: 'src/identity/index.ts',
    contact: 'src/contact/index.ts',
    banking: 'src/banking/index.ts',
    billing: 'src/billing/index.ts',
    currency: 'src/currency/index.ts',
    date: 'src/date/index.ts',
    vehicle: 'src/vehicle/index.ts',
    text: 'src/text/index.ts',
    crypto: 'src/crypto/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  platform: 'neutral',
  fixedExtension: true,
  clean: true,
});
