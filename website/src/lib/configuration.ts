import { normalizeDigits } from 'valibot-ir';
import { createConfigure, objectSchema, type Factory, type Options } from './schema-gen.ts';

export const configure = createConfigure(normalizeDigits);
export { objectSchema, type Factory, type Options };
