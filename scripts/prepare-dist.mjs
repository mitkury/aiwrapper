import { cpSync, rmSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
rmSync(dist, { recursive: true, force: true });
// The catalog ships its own ESM, types and license.
cpSync(new URL('../src/aimodels/', import.meta.url), new URL('aimodels/', dist), { recursive: true });
