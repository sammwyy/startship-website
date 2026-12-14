import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { syncBranding } from './branding.mjs';

const fallback = fileURLToPath(new URL('../branding/fallback', import.meta.url));
const log = { info() {}, warn() {} };

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'startship-branding-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'public'));
  await cp(fallback, join(root, 'branding/fallback'), { recursive: true });
  return root;
}

async function verifyFallback(root) {
  const manifest = JSON.parse(await readFile(join(fallback, 'manifest.json'), 'utf8'));
  for (const path of ['manifest.json', 'manifest.schema.json', 'REVISION', ...manifest.assets.map(asset => asset.path)]) {
    assert.deepEqual(await readFile(join(root, 'public/branding', path)), await readFile(join(fallback, path)), path);
  }
  const source = JSON.parse(await readFile(join(root, 'public/branding/source.json'), 'utf8'));
  assert.equal(source.mode, 'fallback');
  assert.equal(source.revision, (await readFile(join(fallback, 'REVISION'), 'utf8')).trim());
  assert.equal((await readdir(root)).some(path => path.startsWith('.branding-')), false);
}

test('a build uses one main checkout and records that revision, without retaining old assets', async t => {
  const root = await fixture(t);
  await syncBranding({ root, offline: true, log });
  await writeFile(join(root, 'public/branding/stale.svg'), 'old');
  let checkouts = 0;
  const revision = 'a'.repeat(40);
  const checkout = async destination => {
    checkouts++;
    await cp(fallback, destination, { recursive: true });
    const path = join(destination, 'manifest.json');
    const manifest = JSON.parse(await readFile(path, 'utf8'));
    manifest.version = '1.0.1';
    await writeFile(path, JSON.stringify(manifest));
    await writeFile(join(destination, 'assets/tokens.css'), ':root { --startship-lime: #bada55; }');
    return revision;
  };
  assert.deepEqual(await syncBranding({ root, checkout, log }), { revision, mode: 'main' });
  assert.equal(checkouts, 1);
  const source = JSON.parse(await readFile(join(root, 'public/branding/source.json'), 'utf8'));
  assert.equal(source.revision, revision);
  assert.equal(source.mode, 'main');
  assert.equal(JSON.parse(await readFile(join(root, 'public/branding/manifest.json'), 'utf8')).version, '1.0.1');
  assert.match(await readFile(join(root, 'public/branding/assets/tokens.css'), 'utf8'), /#bada55/);
  assert.equal((await readdir(join(root, 'public/branding'))).includes('stale.svg'), false);
});

test('a network or Git failure uses a complete checked-in snapshot', async t => {
  const root = await fixture(t);
  await syncBranding({ root, log, checkout: async () => { throw new Error('Network unavailable'); } });
  await verifyFallback(root);
});

test('offline mode never tries the network', async t => {
  const root = await fixture(t);
  await syncBranding({ root, offline: true, log, checkout: () => { assert.fail('Unexpected fetch'); } });
  await verifyFallback(root);
});

test('a missing remote asset cannot leave a mixture of new and fallback branding', async t => {
  const root = await fixture(t);
  await syncBranding({ root, log, checkout: async destination => {
    await cp(fallback, destination, { recursive: true });
    await writeFile(join(destination, 'assets/branding.jpg'), 'incomplete new branding');
    await rm(join(destination, 'assets/tokens.css'));
    return 'b'.repeat(40);
  } });
  await verifyFallback(root);
});

test('an unsafe or incompatible manifest falls back without writing outside the bundle', async t => {
  for (const invalid of ['path', 'version']) {
    const root = await fixture(t);
    await syncBranding({ root, log, checkout: async destination => {
      await cp(fallback, destination, { recursive: true });
      const path = join(destination, 'manifest.json');
      const manifest = JSON.parse(await readFile(path, 'utf8'));
      if (invalid === 'path') manifest.assets[0].path = 'assets/../../escape.jpg';
      else manifest.version = '2.0.0';
      await writeFile(path, JSON.stringify(manifest));
      return 'c'.repeat(40);
    } });
    await verifyFallback(root);
  }
});
