import { context } from 'esbuild';

const rehearsal = process.argv[2] === '--test';
const server = await context({ write: false });
const { port } = await server.serve({
  servedir: rehearsal ? 'website/rehearsal' : 'website/dist',
  host: '127.0.0.1',
  port: rehearsal ? 4174 : 4173,
});
console.log('Local preview → http://127.0.0.1:' + port + (rehearsal ? '/valibot-ir/' : '/'));
