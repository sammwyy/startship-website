import type { APIRoute } from 'astro';
import { languages, routes, views } from '../routes';

export const GET: APIRoute = ({ site }) => {
  const urls = views.flatMap(view => languages.map(lang =>
    `<url><loc>${new URL(routes[view][lang], site)}</loc></url>`
  ));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
