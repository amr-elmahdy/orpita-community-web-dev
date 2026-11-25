import { serve } from './static-server.mjs';
const a = await serve(process.env.V43_DIR, 4200), b = await serve('out', 4100);
process.argv = ['node', 'x', 'http://localhost:4200/', 'http://localhost:4100/en/'];
await import('./visual-compare.mjs');
a.close(); b.close(); process.exit(0);
