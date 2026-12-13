# Startship website

The [Startship](https://startship.sh) landing page is built with SvelteKit and the static adapter. This repository serves the website, not the Startship daemon or the [product documentation](https://docs.startship.sh). The product copy and quick-install command target [Startship v0.24.0](https://github.com/sammwyy/startship/releases/tag/v0.24.0). The Linux installer provisions the platform's PostgreSQL database in a Docker container with networking disabled and keeps the generated password on the host. See the [product installation guide](https://github.com/sammwyy/startship/blob/v0.24.0/INSTALL.md) for systemd, Docker Compose, and source installation.

## Development

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Before submitting a change:

```sh
npm run check
npm run build
npm test
```

`npm test` reads the existing `build/` output. Rebuild before testing changes to pages, assets, or generated files. The suite checks localized metadata, canonical and alternate links, crawler files, the install command, product links, shipped images, and matching translation keys.

Preview the production build locally with `npm run preview`.

## Deployment

Publish `build/` to the static host for `https://startship.sh`. Serve directory indexes so `/es/` resolves to `es/index.html`. No Node.js server or database is required to serve the website.

The Dockerfile builds the same static site on Node.js 24 Alpine and serves it on port 80 with Nginx:

```sh
docker build -t startship-website .
docker run --rm -p 8080:80 startship-website
```

## Content and routes

| Output | Source |
| --- | --- |
| English `/` and Spanish `/es/` | `src/routes/[[locale]]/` renders the matching copy and metadata from `src/lib/locales/en.json` and `src/lib/locales/es.json`. |
| `/sitemap.xml` | `src/routes/sitemap.xml/+server.ts` uses the locale paths in `src/lib/i18n.ts`. |
| `/robots.txt` | `static/robots.txt` is copied into the build. |
| `/llms.txt` and `/llms-full.txt` | `src/lib/agent-docs.ts` generates the index and reference. Both reuse the localized landing descriptions, and the full reference also includes the localized platform copy. |

- Update both locale files together and keep their translation keys in sync. The English URL can switch the visible copy in the browser based on the saved language or browser preferences. Each prerendered URL keeps its own metadata and canonical link.
- Product URLs, the target version, and the shared quick-install command live in `src/lib/site.ts`. To target a new product release, verify the tagged installer and product claims, then update the shared version, both locales, and the agent reference as needed. The displayed latest release and star count are fetched at build time and refreshed in the browser, independently of the quick-install version. Their links remain visible if no values are available.
- The theme follows the system until the visitor selects light or dark mode. Language and theme choices are stored in the browser when storage is available. The dither animation respects reduced motion and pauses offscreen.
- Dashboard screenshots in `static/media/` come from [Startship's docs assets](https://github.com/sammwyy/startship/tree/v0.24.0/docs/assets). Run `python3 scripts/generate-art.py` with Pillow and DejaVu Sans installed to regenerate the checked-in `orbit.webp` hero image and `og.jpg` social card. The normal build uses the checked-in assets and does not require Python.
