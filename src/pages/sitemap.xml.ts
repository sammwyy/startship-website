import type { APIRoute } from 'astro';
import { languages, routes, views } from '../routes';

export const GET: APIRoute = ({ site }) => {
  const urls = views.flatMap(view => languages.map(lang =>
    `<url><loc>${new URL(routes[view][lang], site)}</loc>
${languages.map(alternate => `<xhtml:link rel="alternate" hreflang="${alternate}" href="${new URL(routes[view][alternate], site)}" />`).join('\n')}
<xhtml:link rel="alternate" hreflang="x-default" href="${new URL(routes[view].en, site)}" />
</url>`
  ));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
