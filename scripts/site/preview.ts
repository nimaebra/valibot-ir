import { context } from 'esbuild';

const server = await context({ write: false });
const { port } = await server.serve({ servedir: 'website/dist', host: '127.0.0.1', port: 4173 });
console.log('Local preview → http://127.0.0.1:' + port);
