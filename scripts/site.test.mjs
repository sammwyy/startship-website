import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const read = (path) => readFile(new URL(`../build/${path}`, import.meta.url), 'utf8');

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
