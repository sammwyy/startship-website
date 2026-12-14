import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const origin = 'https://startship.sh';
const release = 'https://github.com/sammwyy/startship/releases/latest';
const docs = 'https://docs.startship.sh';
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

test('both homepages have an evergreen release fallback and explain PostgreSQL', () => {
  for (const path of routes[0]) {
    const html = page(path);
    assert.ok(html.includes(release), path);
    assert.match(html, /data-latest-release/);
    assert.match(html, /data-release-version/);
    assert.ok(html.includes(path === '/' ? 'Latest release' : 'Última versión'), path);
    assert.doesNotMatch(html, /href="[^"]+\/releases\/tag\//);
    assert.match(html, /PostgreSQL/);
    assert.match(html, /startshipd/);
    assert.match(html, /WebSockets/);
    assert.match(html, /GitOps/);
    assert.match(html, /Env Groups/);
  }
});

test('all localized pages use the local shared branding bundle and keep app icons resolvable', () => {
  const manifest = JSON.parse(page('/branding/manifest.json'));
  const asset = id => `/branding/${manifest.assets.find(asset => asset.id === id).path}`;
  const logo = page(asset('svg-logo-currentcolor'));
  const mark = page(asset('svg-mark-currentcolor'));
  for (const path of routes.flat()) {
    const html = page(path);
    assert.ok(html.includes(logo), `${path}: shared logo`);
    assert.ok(html.includes(`content="${manifest.tokens.ink}"`), `${path}: theme color`);
    for (const id of ['tokens-css', 'favicon-favicon-svg', 'favicon-favicon-ico', 'favicon-favicon-32x32-png',
      'favicon-favicon-16x16-png', 'favicon-apple-touch-icon-png', 'favicon-site-webmanifest']) {
      assert.ok(html.includes(`href="${asset(id)}"`), `${path}: ${id}`);
    }
    assert.ok(html.includes(`content="${origin}${asset('social-og-image-png')}"`), `${path}: social image`);
    assert.doesNotMatch(html, /(?:https?:)?\/\/[^"\s]*startship-branding/);
    assert.doesNotMatch(html, /(?:href|src)="\/(?:startship\.svg|favicon\.svg|apple-touch-icon\.png|social-[^"]+\.png)"/);
  }
  for (const path of routes[0]) assert.ok(page(path).includes(mark), `${path}: shared hero mark`);
  const webManifestPath = asset('favicon-site-webmanifest');
  const webManifest = JSON.parse(page(webManifestPath));
  for (const icon of webManifest.icons) {
    const path = new URL(icon.src, `${origin}${webManifestPath}`).pathname;
    assert.ok(existsSync(output(path)), path);
  }
  for (const entry of manifest.assets) assert.ok(existsSync(output(`/branding/${entry.path}`)), entry.path);
  const source = JSON.parse(page('/branding/source.json'));
  assert.match(source.revision, /^[a-f0-9]{40}$/);
  assert.ok(['main', 'fallback'].includes(source.mode));
});

test('both install pages keep setup instructions without the obsolete migration notice', () => {
  for (const path of routes[2]) {
    const html = page(path);
    assert.match(html, /sudo sh install.sh/);
    assert.match(html, /PostgreSQL/);
    assert.doesNotMatch(html, /upgrade-title|class="upgrade"|SQLite/);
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
    assert.doesNotMatch(html, /SQLite|upgrade-title/);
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
  assert.ok(full.includes(`[Latest stable release](${release})`));
  assert.doesNotMatch(full, /SQLite|releases\/tag\//);
  const json = JSON.parse(full.match(/```json\n([\s\S]*?)\n```/)[1]);
  assert.equal(json.mcpServers.startship.type, 'http');
  assert.equal(json.mcpServers.startship.url, 'https://startship.example.com/api/mcp');
});
