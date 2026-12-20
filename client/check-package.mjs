import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { npm } from '../scripts/npm.mjs';

const root = fileURLToPath(new URL('./', import.meta.url));
const temporary = mkdtempSync(join(tmpdir(), 'aiwrapper-package-'));

try {
  const packed = JSON.parse(execFileSync(...npm([
    'pack', '--ignore-scripts', '--json', '--pack-destination', temporary,
  ], { cwd: root, encoding: 'utf8' })))[0];
  for (const { path } of packed.files) {
    assert(/^(dist\/[\w-]+(?:\.js|\.d\.ts)|README\.md|LICENSE|package\.json)$/.test(path), path);
  }
  writeFileSync(join(temporary, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  execFileSync(...npm(['install', '--offline', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund', join(temporary, packed.filename)], {
    cwd: temporary, stdio: 'inherit',
  }));
  const installed = JSON.parse(readFileSync(join(temporary, 'package-lock.json'), 'utf8'));
  assert.deepEqual(Object.keys(installed.packages), ['', 'node_modules/aiwrapper']);
  execFileSync(process.execPath, ['--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import * as sdk from 'aiwrapper';
    import { AgentClient } from 'aiwrapper/client';
    assert.deepEqual(Object.keys(sdk).sort(), ['AgentClient', 'SessionError']);
    assert.equal(sdk.AgentClient, AgentClient);
    for (const subpath of ['aiwrapper/speech', 'aiwrapper/bedrock']) {
      await assert.rejects(import(subpath), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
    }
  `], { cwd: temporary, stdio: 'inherit' });
  writeFileSync(join(temporary, 'consumer.ts'), `
    import { AgentClient } from 'aiwrapper/client';
    const agent = new AgentClient({ url: '/api/cascade' });
    agent.on('transcript', event => console.log(event.text));
  `);
  execFileSync(process.execPath, [`${root}node_modules/typescript/bin/tsc`,
    '--noEmit', '--strict', '--skipLibCheck', '--target', 'ES2022',
    '--module', 'NodeNext', '--moduleResolution', 'NodeNext', 'consumer.ts',
  ], { cwd: temporary, stdio: 'inherit' });
  console.log(`Verified ${packed.filename}: browser SDK, no runtime dependencies, and TypeScript consumer.`);
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
