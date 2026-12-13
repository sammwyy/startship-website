import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const origin = 'https://startship.sh';
const release = 'https://github.com/sammwyy/startship/releases/tag/v0.24.0';
const upgrade = 'https://github.com/sammwyy/startship/blob/main/INSTALL.md#upgrade';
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
