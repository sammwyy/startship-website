import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const origin = 'https://startship.sh';
const release = 'https://github.com/sammwyy/startship/releases/tag/v0.24.0';
const docs = 'https://docs.startship.sh';
const upgrade = `${docs}/start/installation/#upgrade`;
const routes = [
  ['/', '/es/'],
  ['/catalog/', '/es/catalogo/'],
  ['/install/', '/es/instalar/'],
  ['/sponsor/', '/es/patrocinar/'],
];
const output = pathname => new URL(`../dist${pathname}${pathname.endsWith('/') ? 'index.html' : ''}`, import.meta.url);
const page = pathname => readFileSync(output(pathname), 'utf8');

test('localized routes have reciprocal alternates and valid internal links and assets', () => {
  for (const [en, es] of routes) {
    for (const [lang, path] of [['en', en], ['es', es]]) {
      const html = page(path);
      assert.ok(html.includes(`<html lang="${lang}">`), path);
      assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`), path);
      assert.ok(html.includes(`hreflang="en" href="${origin}${en}"`), path);
      assert.ok(html.includes(`hreflang="es" href="${origin}${es}"`), path);
      for (const [, target] of html.matchAll(/\s(?:href|src)="([/#][^"]*)"/g)) {
        const { pathname, hash } = new URL(target, `${origin}${path}`);
        assert.ok(existsSync(output(pathname)), `${path} → ${target}`);
        if (pathname.endsWith('/') && hash) {
          assert.ok(page(pathname).includes(`id="${hash.slice(1)}"`), `${path} → ${target}`);
        }
      }
    }
  }
});

test('both homepages link the current release and explain PostgreSQL', () => {
  for (const path of routes[0]) {
    const html = page(path);
    assert.ok(html.includes(release), path);
    assert.match(html, /PostgreSQL/);
    assert.match(html, /startshipd/);
    assert.match(html, /WebSockets/);
    assert.match(html, /GitOps/);
    assert.match(html, /Env Groups/);
  }
});

test('both install pages warn before the install commands and link the upgrade guide', () => {
  for (const path of routes[2]) {
    const html = page(path);
    const warning = html.indexOf(upgrade);
    assert.ok(warning > 0 && warning < html.indexOf('sudo sh install.sh'), path);
    assert.match(html, /v0\.24\.0/);
    assert.match(html, /PostgreSQL[^.]+SQLite/);
    assert.match(html, /startship-database|database credentials|credenciales de la base de datos/);
  }
});

test('all pages link canonical documentation and publish text discovery links', () => {
  for (const path of routes.flat()) {
    const html = page(path);
    assert.ok(html.includes(`href="${docs}"`), path);
    assert.ok(html.includes('href="/llms.txt"'), path);
    assert.ok(html.includes('href="/llms-full.txt"'), path);
    assert.ok(!html.includes('github.com/sammwyy/startship/tree/main/docs'), path);
    assert.ok(!html.includes('github.com/sammwyy/startship/blob/main/INSTALL.md'), path);
  }
});

const decode = text => text.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&gt;', '>').replaceAll('&lt;', '<').replaceAll('&amp;', '&');

test('both languages have setup instructions and usable MCP configuration', () => {
  for (const path of [...routes[0], ...routes[2]]) {
    const html = page(path);
    assert.ok(html.includes(`href="${docs}/start/installation/"`), path);
    assert.ok(html.includes(`href="${docs}/start/first-deployment/"`), path);
    assert.ok(html.includes(`href="${docs}/api/mcp/"`), path);
    assert.ok(html.includes('127.0.0.1:9000'), path);
    const [, encoded] = html.match(/<code data-mcp-config[^>]*>([\s\S]*?)<\/code>/) ?? [];
    assert.ok(encoded, `${path}: missing MCP configuration`);
    const config = JSON.parse(decode(encoded));
    assert.equal(config.mcpServers.startship.type, 'http');
    assert.equal(config.mcpServers.startship.url, 'https://startship.example.com/api/mcp');
    assert.equal(config.mcpServers.startship.headers.Authorization, 'Bearer YOUR_STARTSHIP_TOKEN');
  }
});

test('crawl discovery covers exactly the localized website with reciprocal language links', () => {
  const sitemap = page('/sitemap.xml');
  const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => match[1]);
  assert.equal(entries.length, routes.flat().length);
  assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  for (const [en, es] of routes) {
    for (const path of [en, es]) {
      const entry = entries.find(entry => entry.includes(`<loc>${origin}${path}</loc>`));
      assert.ok(entry, path);
      assert.ok(entry.includes(`hreflang="en" href="${origin}${en}"`), path);
      assert.ok(entry.includes(`hreflang="es" href="${origin}${es}"`), path);
      assert.ok(entry.includes(`hreflang="x-default" href="${origin}${en}"`), path);
    }
  }
  assert.ok(!sitemap.includes(docs));
  const robots = page('/robots.txt');
  assert.match(robots, /User-agent: \*\s+Allow: \//);
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
});

test('model-readable files include absolute local links and self-contained setup and MCP guidance', () => {
  for (const path of ['/llms.txt', '/llms-full.txt']) {
    const text = page(path);
    assert.ok(text.startsWith('# Startship'), path);
    assert.ok(text.includes(docs), path);
    assert.ok(text.includes(`${origin}/es/`), path);
    assert.ok(text.includes(`${docs}/api/mcp/`), path);
    for (const [, target] of text.matchAll(/\]\((https:\/\/startship\.sh[^)]*)\)/g)) {
      const { pathname, hash } = new URL(target);
      assert.ok(existsSync(output(pathname)), `${path} → ${target}`);
      if (hash) assert.ok(page(pathname).includes(`id="${hash.slice(1)}"`), target);
    }
  }
  assert.ok(page('/llms.txt').includes(`${origin}/llms-full.txt`));
  const full = page('/llms-full.txt');
  assert.match(full, /PostgreSQL/);
  assert.match(full, /sudo sh install.sh --dashboard-listen 127\.0\.0\.1:9000/);
  assert.match(full, /Streamable HTTP/);
  assert.match(full, /## MCP/);
  assert.match(full, /Account settings → Tokens/);
  assert.match(full, /English/);
  assert.match(full, /Español/);
  const json = JSON.parse(full.match(/```json\n([\s\S]*?)\n```/)[1]);
  assert.equal(json.mcpServers.startship.type, 'http');
  assert.equal(json.mcpServers.startship.url, 'https://startship.example.com/api/mcp');
});
