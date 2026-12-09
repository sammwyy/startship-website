import { localeCodes, locales } from '#lib/i18n';
import { site } from '#lib/site';

export const prerender = true;

export function GET() {
  const alternates = localeCodes.map((code) =>
    `<xhtml:link rel="alternate" hreflang="${code}" href="${site + locales[code].path}"/>`
  ).join('');
  const urls = localeCodes.map((code) =>
    `<url><loc>${site + locales[code].path}</loc>${alternates}<xhtml:link rel="alternate" hreflang="x-default" href="${site}/"/></url>`
  ).join('\n');

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' }
  });
}
