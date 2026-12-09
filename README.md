# Startship website

The bilingual landing page for [Startship](https://startship.sh), built with SvelteKit and the static adapter. See [the docs](https://docs.startship.sh) for product documentation and [the project repository](https://github.com/sammwyy/startship) for source and releases.

## Development

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

```sh
npm run check
npm run build
npm test
npm run preview
```

Publish the `build/` directory to a static host at `https://startship.sh`. No application server is required. To serve the same output in a container, run `docker build -t startship-website .` and `docker run --rm -p 8080:80 startship-website`.

## Content

- Copy lives in `src/lib/locales/`. To add a language, register its locale and path in `src/lib/i18n.ts` and provide the same message keys. Its page, alternate links, and sitemap entry are generated from that registry.
- English renders at `/` and Spanish at `/es/`. The English entry point also honors browser language preferences unless the visitor has selected a language.
- GitHub stats are fetched at build time and refreshed in the browser. If GitHub is unavailable, the release and stargazer links still work.
- Dashboard images are optimized local WebP copies of the fresh [Startship docs assets](https://github.com/sammwyy/startship/tree/main/docs/assets): `dashboard.png`, `deployments.png`, `environment.png`, and `apps-marketplace.png`. The product showcase switches between these views without leaving the page.
- The hero uses an interactive Canvas 2D ordered-dither field with the fixed lime brand accent on black. It stops animating offscreen, in hidden tabs, or when reduced motion is requested. A static fallback remains without JavaScript or canvas support.
- Regenerate the dither fallback and social artwork with `python3 scripts/generate-art.py` (Pillow and DejaVu Sans required).
