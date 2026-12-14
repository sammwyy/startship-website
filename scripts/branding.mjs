import { execFile } from 'node:child_process';
import { copyFile, lstat, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { promisify } from 'node:util';

const exec = promisify(execFile);
export const repository = 'https://github.com/sammwyy/startship-branding';
const required = [
  'svg-logo-currentcolor', 'svg-mark-currentcolor', 'tokens-css', 'social-og-image-png',
  'favicon-favicon-svg', 'favicon-favicon-ico', 'favicon-favicon-16x16-png',
  'favicon-favicon-32x32-png', 'favicon-favicon-48x48-png', 'favicon-apple-touch-icon-png',
  'favicon-android-chrome-192x192-png', 'favicon-android-chrome-512x512-png',
  'favicon-maskable-512x512-png', 'favicon-site-webmanifest',
];

async function checkoutMain(destination) {
  await exec('git', ['clone', '--quiet', '--depth=1', '--single-branch', '--branch=main',
    `${repository}.git`, destination], {
    timeout: 20_000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  const { stdout } = await exec('git', ['-C', destination, 'rev-parse', 'HEAD']);
  return stdout.trim();
}

async function copySnapshot(source, destination, revision, mode) {
  if (!/^[a-f0-9]{40}$/.test(revision)) throw new Error('Invalid branding revision');
  const manifest = JSON.parse(await readFile(join(source, 'manifest.json'), 'utf8'));
  if (!/^1\./.test(manifest.version) || !Array.isArray(manifest.assets)) {
    throw new Error('Unsupported branding manifest');
  }
  for (const name of ['lime', 'ink', 'white', 'lime-on-light']) {
    if (!/^#[a-f0-9]{6}$/i.test(manifest.tokens?.[name])) throw new Error(`Missing color: ${name}`);
  }
  const ids = new Set();
  const paths = new Set();
  for (const asset of manifest.assets) {
    if (typeof asset.id !== 'string' || ids.has(asset.id) || paths.has(asset.path) ||
        typeof asset.path !== 'string' || !/^assets\/[a-zA-Z0-9_./-]+$/.test(asset.path) ||
        asset.path.split('/').some(part => !part || part === '.' || part === '..') ||
        extname(asset.path) !== `.${asset.format}`) throw new Error('Invalid branding asset');
    ids.add(asset.id);
    paths.add(asset.path);
  }
  if (required.some(id => !ids.has(id))) throw new Error('Incomplete branding manifest');

  // A complete snapshot is staged before replacing any previously generated files.
  for (const path of ['manifest.json', 'manifest.schema.json', ...paths]) {
    if (!(await lstat(join(source, path))).isFile()) throw new Error(`Not a file: ${path}`);
    if (!(await lstat(join(source, path))).size) throw new Error(`Empty asset: ${path}`);
    await mkdir(dirname(join(destination, path)), { recursive: true });
    await copyFile(join(source, path), join(destination, path));
  }
  await writeFile(join(destination, 'REVISION'), `${revision}\n`);
  await writeFile(join(destination, 'source.json'), `${JSON.stringify({ repository, revision, mode }, null, 2)}\n`);
}

export async function syncBranding({ root, offline = false, checkout = checkoutMain, log = console } = {}) {
  const work = await mkdtemp(join(root, '.branding-'));
  const bundle = join(work, 'bundle');
  const destination = join(root, 'public/branding');
  let revision;
  let mode = 'main';
  try {
    try {
      if (offline) throw new Error('Offline mode');
      const source = join(work, 'checkout');
      revision = await checkout(source);
      await copySnapshot(source, bundle, revision, mode);
    } catch (error) {
      log.warn(`Using the checked-in branding fallback (${error.message}).`);
      await rm(bundle, { recursive: true, force: true });
      const fallback = join(root, 'branding/fallback');
      revision = (await readFile(join(fallback, 'REVISION'), 'utf8')).trim();
      mode = 'fallback';
      await copySnapshot(fallback, bundle, revision, mode);
    }

    const previous = join(work, 'previous');
    let hadPrevious = false;
    try {
      await rename(destination, previous);
      hadPrevious = true;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    try {
      await rename(bundle, destination);
    } catch (error) {
      if (hadPrevious) await rename(previous, destination);
      throw error;
    }
    log.info(`Startship branding: ${revision} (${mode}).`);
    return { revision, mode };
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}
