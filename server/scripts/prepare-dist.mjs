import { cp, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const distRoot = resolve('dist');
const compiledServerSrc = resolve(distRoot, 'server', 'src');
const compiledServerRoot = resolve(distRoot, 'server');
const compiledSharedRoot = resolve(distRoot, 'shared');

await cp(compiledServerSrc, distRoot, { recursive: true });
await rm(compiledServerRoot, { recursive: true, force: true });
await rm(compiledSharedRoot, { recursive: true, force: true });
