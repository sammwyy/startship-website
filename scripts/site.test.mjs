import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { test } from 'node:test';

const read = (path) => readFile(new URL(`../build/${path}`, import.meta.url), 'utf8');
const locale = async (code) => JSON.parse(await readFile(new URL(`../src/lib/locales/${code}.json`, import.meta.url), 'utf8'));

test('English and Spanish render with localized metadata and reciprocal alternates', async () => {
  const en = await read('index.html');
  const es = await read('es/index.html');
  assert.match(en, /<html lang="en">/);
  assert.match(en, /Ship on your/);
  assert.match(en, /rel="canonical" href="https:\/\/startship\.sh\/"/);
  assert.match(es, /<html lang="es">/);
  assert.match(es, /Desplegá a/);
  assert.match(es, /rel="canonical" href="https:\/\/startship\.sh\/es\/"/);
  for (const page of [en, es]) {
    assert.match(page, /hreflang="en" href="https:\/\/startship\.sh\/"/);
    assert.match(page, /hreflang="es" href="https:\/\/startship\.sh\/es\/"/);
    assert.match(page, /application\/ld\+json/);
    assert.match(page, /https:\/\/docs\.startship\.sh\/getting-started/);
    assert.match(page, /127\.0\.0\.1:9000/);
  }
});

test('built crawler and agent files point to the landing and installation guide', async () => {
  const [robots, sitemap, index, full] = await Promise.all(
    ['robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt'].map(read)
  );
  assert.match(robots, /Sitemap: https:\/\/startship\.sh\/sitemap\.xml/);
  assert.match(sitemap, /<loc>https:\/\/startship\.sh\/es\/<\/loc>/);
  assert.match(index, /https:\/\/startship\.sh\/llms-full\.txt/);
  assert.match(full, /https:\/\/docs\.startship\.sh\/getting-started/);
  assert.match(full, /--dashboard-listen 127\.0\.0\.1:9000/);
});

test('agent files share landing copy and the PostgreSQL installer command', async () => {
  const [index, full] = await Promise.all([read('llms.txt'), read('llms-full.txt')]);
  const install = full.split('\n').find((line) => line.startsWith('    curl '))?.trim();
  const guide = 'https://github.com/sammwyy/startship/blob/main/INSTALL.md';
  assert.equal(install, 'curl -fsSL https://raw.githubusercontent.com/sammwyy/startship/main/install.sh -o install.sh && sudo sh install.sh --dashboard-listen 127.0.0.1:9000');
  assert.match(full, /startship-postgres.*without networking/);
  assert.match(full, /\/etc\/startship\/database\/password/);
  assert.ok(index.includes(guide));
  assert.ok(full.includes(guide));
  for (const [code, path] of [['en', '/'], ['es', '/es/']]) {
    const [page, { description, installGuide, platformText }] = await Promise.all([read(`${path.slice(1)}index.html`), locale(code)]);
    assert.match(platformText, /PostgreSQL/);
    assert.ok(page.includes(platformText), `${code} page must include the platform copy`);
    assert.ok(page.includes(`href="https://docs.startship.sh/getting-started">${installGuide}`), `${code} page must link to Getting Started from the install section`);
    assert.ok(page.replaceAll('&amp;', '&').includes(`<code>${install}</code>`), `${code} page must use the same install command`);
    for (const file of [index, full]) {
      assert.ok(file.includes(`(https://startship.sh${path}): ${description}`), `agent file must include the ${code} landing URL and description`);
    }
    assert.ok(full.includes(platformText), `agent reference must include the ${code} platform copy`);
  }
});

test('static pages retain product links, sponsorship, credits, and shipped images', async () => {
  for (const path of ['index.html', 'es/index.html']) {
    const page = await read(path);
    for (const url of [
      'https://docs.startship.sh',
      'https://docs.startship.sh/getting-started',
      'https://github.com/sammwyy/startship',
      'https://github.com/sammwyy/startship/releases/latest',
      'https://github.com/sammwyy/startship/stargazers',
      'https://github.com/sponsors/sammwyy',
      'https://github.com/sammwyy',
      'https://github.com/startship-sh'
    ]) assert.ok(page.includes(`href="${url}"`), `${path} must link to ${url}`);
    for (const [, source] of page.matchAll(/<img[^>]+src="(\/[^\"]+)"/g)) {
      assert.ok((await stat(new URL(`../build${source}`, import.meta.url))).size > 0);
    }
  }
});

test('English and Spanish expose the same translation keys', async () => {
  const keys = (value, prefix = '') => Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'object' ? keys(child, `${prefix}${key}.`) : [`${prefix}${key}`]
  ).sort();
  assert.deepEqual(keys(await locale('en')), keys(await locale('es')));
});
