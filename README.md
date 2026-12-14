# Startship website

The bilingual Astro product site for [Startship](https://startship.sh), an open-source, self-hosted deployment platform.

| Site | Purpose |
| --- | --- |
| [startship.sh](https://startship.sh) | Product, app catalog, and basic setup/MCP guidance in English and Spanish |
| [docs.startship.sh](https://docs.startship.sh) | Canonical installation, deployment, configuration, CLI, and MCP documentation |
| [sammwyy/startship](https://github.com/sammwyy/startship) | Daemon, dashboard, CLI, and releases |

## Get started with Startship

Start with the website’s [setup overview](https://startship.sh/#get-started) or [installation page](https://startship.sh/install/). The [full installation guide](https://docs.startship.sh/start/installation/) covers systemd, Docker Compose, private dashboard access, and upgrades. Follow the [first deployment guide](https://docs.startship.sh/start/first-deployment/) to connect a repository and publish an application.

To connect an MCP client, create an MCP-enabled token in your own Startship instance and use its `/api/mcp` Streamable HTTP endpoint. This website does not host the MCP endpoint. See the [MCP and access-token guide](https://docs.startship.sh/api/mcp/) for configuration and permissions.

## Develop the website

Use Node.js 22.12+ and npm.

Git is used to fetch the shared branding on build and dev-server startup. If it
is missing or the network is unavailable, the checked-in snapshot is used.

```sh
npm ci
npm run dev -- --host 0.0.0.0
```

Before opening a pull request:

```sh
npm run check
npm run build
npm test
git diff --check
```

Tests inspect the generated `dist/` output, so build before testing. Deploy `dist/` as a static site.

## Shared branding

The [shared branding repository](https://github.com/sammwyy/startship-branding)
is resolved from `main` once per build. Its manifest, logo, monochrome hero
mark, favicon suite, web manifest, social image, and color tokens are served
locally. No tag or lockfile edit is needed after branding changes: rebuild the
site to pick them up. This does not trigger website deployments automatically.

The build logs its source commit; `/branding/source.json` also records it.
If fetching or validation fails, the entire checked-in snapshot is used instead
of a partial update. To build deliberately without fetching:

```sh
STARTSHIP_BRANDING_OFFLINE=1 npm run build
```

`npm run check` uses the fallback without fetching. See
[`branding/README.md`](branding/README.md) for snapshot details.

Product screenshots in `public/screens/` are checked-in copies of the product's
[`docs/assets/`](https://github.com/sammwyy/startship/tree/main/docs/assets), not
runtime hotlinks. Refresh them together when the product captures change;
syncing the shared brand kit does not regenerate dashboard screenshots.

## Content and discovery

- `src/content.ts` defines shared copy and canonical documentation links.
- `src/onboarding.ts` shares setup and MCP instructions between pages and model-readable text.
- `src/routes.ts` defines localized routes; each sitemap entry has reciprocal language alternates.
- `src/discovery.ts` generates [`llms.txt`](https://startship.sh/llms.txt) and [`llms-full.txt`](https://startship.sh/llms-full.txt) from shared product, onboarding, FAQ, feature, and catalog data.
- [`robots.txt`](https://startship.sh/robots.txt) allows crawling and declares the [website sitemap](https://startship.sh/sitemap.xml). Documentation URLs belong in the docs site’s own sitemap, not this site’s.

Keep links to full guides on `docs.startship.sh`. GitHub links are for source files, releases, issues, and contributions.

## Automatic release badge

The homepage reads GitHub’s public latest-release API in the browser, so a new stable release updates both the version label and release link without rebuilding the website. Successful responses are cached locally for five minutes to reduce unauthenticated API requests. Drafts, prereleases, and malformed responses are ignored.

Without JavaScript, or when GitHub is offline/rate-limited and no fresh cache exists, the localized badge links to `/releases/latest` without displaying a pinned or expired version. Machine-readable text also uses that permanent latest-release link. No GitHub token is embedded or needed.
