<script lang="ts">
  import { onMount } from 'svelte';
  import '@fontsource-variable/inter';
  import '@fontsource/instrument-serif/latin-400-italic.css';
  import '#lib/site.css';
  import Icon from '#lib/Icon.svelte';
  import Dither from '#lib/Dither.svelte';
  import { getGitHubStats } from '#lib/github';
  import { localeCodes, locales, supportedLocale } from '#lib/i18n';
  import type { Locale, Messages } from '#lib/i18n';
  import { developer, docs, github, guide, install, installationGuide, organization, site, sponsor } from '#lib/site';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let preferred = $state<{ locale: Locale; messages: Messages }>();
  let live = $state<Awaited<ReturnType<typeof getGitHubStats>>>();
  let copyResult = $state<'copied' | 'copyFailed'>();
  let copyTimer: ReturnType<typeof setTimeout> | undefined;
  let view = $state<'overview' | 'deployments' | 'environment' | 'marketplace'>('overview');
  let theme = $state<'light' | 'dark'>('light');
  let ready = $state(false);
  let t = $derived(preferred?.messages ?? data.messages);
  let active = $derived(preferred?.locale ?? data.locale);
  let stars = $derived(live?.stars ?? data.stats.stars);
  let release = $derived(live?.release ?? data.stats.release);
  let canonical = $derived(site + locales[data.locale].path);

  const features = {
    deploy: `${docs}/pipelines`,
    services: `${docs}/recipes`,
    traffic: `${guide}#3-route-a-domain`,
    workspace: docs,
    operate: `${docs}/cli`,
    backups: `${docs}/agents`
  };
  const featureKeys = Object.keys(features) as (keyof typeof features)[];
  const views = ['overview', 'deployments', 'environment', 'marketplace'] as const;
  const viewImages = { overview: 'dashboard', deployments: 'deployments', environment: 'environment', marketplace: 'marketplace' };
  const structuredData = $derived(JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication', '@id': site + '/#software', name: 'Startship',
        url: canonical, description: data.messages.description, inLanguage: data.locale,
        applicationCategory: 'DeveloperApplication', operatingSystem: 'Linux',
        image: site + '/media/dashboard.webp', screenshot: site + '/media/dashboard.webp',
        license: github + '/blob/main/LICENSE', sameAs: github,
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
        publisher: { '@id': site + '/#organization' }, author: { '@id': site + '/#developer' }
      },
      { '@type': 'Organization', '@id': site + '/#organization', name: 'Startship', url: site, sameAs: organization, logo: site + '/apple-touch-icon.png' },
      { '@type': 'Person', '@id': site + '/#developer', name: 'Sammwy', url: developer }
    ]
  }).replaceAll('<', '\\u003c'));

  onMount(() => {
    theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    ready = true;
    const colorPreference = matchMedia('(prefers-color-scheme: dark)');
    const followSystem = () => {
      try { if (localStorage.getItem('startship-theme')) return; } catch { /* Follow the system without storage. */ }
      applyTheme(colorPreference.matches ? 'dark' : 'light');
    };
    colorPreference.addEventListener('change', followSystem);
    let saved: string | null = null;
    try { saved = localStorage.getItem('startship-locale'); } catch { /* Storage can be blocked. */ }
    const locale = supportedLocale(saved) ?? navigator.languages.map(supportedLocale).find(Boolean)
      ?? supportedLocale(navigator.language);
    if (data.locale === 'en' && locale && locale !== data.locale) {
      void locales[locale].load().then((messages) => {
        preferred = { locale, messages };
        document.documentElement.lang = locale;
      }).catch(() => {});
    }
    void getGitHubStats().then((stats) => { live = stats; });
    return () => {
      clearTimeout(copyTimer);
      colorPreference.removeEventListener('change', followSystem);
    };
  });

  function applyTheme(next: 'light' | 'dark') {
    theme = next;
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#10110f' : '#f7f8f2');
  }

  function toggleTheme() {
    applyTheme(theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('startship-theme', theme); } catch { /* The toggle still works without storage. */ }
  }

  function rememberLocale(locale: Locale) {
    try { localStorage.setItem('startship-locale', locale); } catch { /* Language links still work. */ }
  }

  async function copyInstall() {
    try {
      await navigator.clipboard.writeText(install);
      copyResult = 'copied';
    } catch {
      copyResult = 'copyFailed';
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { copyResult = undefined; }, 3500);
  }
</script>

<svelte:head>
  <title>{data.messages.title}</title>
  <meta name="description" content={data.messages.description}>
  <link rel="canonical" href={canonical}>
  {#each localeCodes as locale}
    <link rel="alternate" hreflang={locale} href={site + locales[locale].path}>
  {/each}
  <link rel="alternate" hreflang="x-default" href={site + '/'}>
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Startship">
  <meta property="og:locale" content={data.locale === 'es' ? 'es_AR' : 'en_US'}>
  <meta property="og:locale:alternate" content={data.locale === 'es' ? 'en_US' : 'es_AR'}>
  <meta property="og:title" content={data.messages.title}>
  <meta property="og:description" content={data.messages.description}>
  <meta property="og:url" content={canonical}>
  <meta property="og:image" content={site + '/media/og.jpg'}>
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Startship">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content={data.messages.title}>
  <meta name="twitter:description" content={data.messages.description}>
  <meta name="twitter:image" content={site + '/media/og.jpg'}>
  {@html `<script type="application/ld+json">${structuredData}</script>`}
</svelte:head>

<a class="skip" href="#main">{t.skip}</a>
<header class="masthead">
  <div class="shell header-inner">
    <a href={locales[active].path} class="brand" data-sveltekit-reload><img class="logo-dark" src="/logo-brand.svg" alt="Startship" width="142" height="32"><img class="logo-light" src="/logo-light.svg" alt="Startship" width="142" height="32"></a>
    <nav aria-label={t.nav}>
      <a class="nav-platform" href="#platform">{t.platform}</a>
      <a href={docs}>{t.documentation}<Icon name="external" width="13" height="13" /></a>
      <a class="github-nav" href={github} aria-label={t.github}><Icon name="github" width="17" height="17" /><span>GitHub</span>{#if stars !== null}<span class="star-count"><Icon name="star" width="12" height="12" />{new Intl.NumberFormat(active, { notation: 'compact' }).format(stars)}</span>{/if}</a>
    </nav>
    <div class="language" role="group" aria-label={t.language}>
      {#each localeCodes as locale}
        <a href={locales[locale].path} hreflang={locale} lang={locale} aria-label={locales[locale].name}
          aria-current={active === locale ? 'true' : undefined} onclick={() => rememberLocale(locale)} data-sveltekit-reload>{locales[locale].label}</a>
      {/each}
    </div>
    <button class="theme-toggle" type="button" aria-label={t.darkMode} aria-pressed={ready ? theme === 'dark' : undefined} disabled={!ready} onclick={toggleTheme}>
      <Icon name="sun" width="16" height="16" /><span class="theme-track"><span></span></span><Icon name="moon" width="15" height="15" />
    </button>
  </div>
</header>

<main id="main">
  <div class="hero-wrap">
    <div class="hero-art" aria-hidden="true"><Dither /></div>
  <section class="hero shell" aria-labelledby="hero-title">
    <div class="hero-copy">
      <p class="eyebrow hero-kicker"><span aria-hidden="true">✳</span>{t.heroLabel}</p>
      <h1 id="hero-title">{t.hero1}<br><em>{t.hero2}</em></h1>
      <p class="lede">{t.heroText}</p>
      <div class="actions">
        <a class="button primary" href={guide}>{t.start}<Icon name="arrow" /></a>
        <a class="text-link" href={github}><Icon name="github" width="18" height="18" />{t.source}<Icon name="external" width="14" height="14" /></a>
      </div>
      <p class="hero-footnote">{t.heroFootnote}</p>
    </div>
    <figure class="orbit">
      <div class="orbit-top"><span>STARTSHIP</span><Icon name="external" width="22" height="22" /></div>
      <img src="/media/orbit.webp" alt="" width="960" height="960" fetchpriority="high">
      <figcaption><span>{t.orbitCaption}</span><span aria-hidden="true">↗</span></figcaption>
    </figure>
  </section>
  <div class="hero-meta shell">
    <div class="repo">
    <a href={github + '/releases/latest'}><span>{t.release}</span>{#if release}<strong>{release}</strong>{/if}<Icon name="arrow" width="14" height="14" /></a>
    <a href={github + '/stargazers'}><Icon name="star" width="13" height="13" />{#if stars !== null}<strong>{new Intl.NumberFormat(active).format(stars)}</strong>{/if}{t.stars}</a>
    </div>
    <a href="#install">{t.installAction}<Icon name="deploy" width="15" height="15" /></a>
  </div>
  </div>

  <section class="dashboard shell" aria-label={t.dashboardLabel}>
    <div class="showcase-toolbar">
      <span class="showcase-label">{t.dashboardLabel}</span>
      <div class="view-switch" role="group" aria-label={t.viewsLabel}>
        {#each views as item}<button type="button" aria-pressed={view === item} onclick={() => { view = item; }}>{t.views[item]}</button>{/each}
      </div>
    </div>
    <div class="dashboard-frame">
      {#if view === 'overview'}
        <img class="screenshot-dark" src="/media/dashboard.webp" width="1440" height="900" alt={t.viewAlts.overview} decoding="async">
        <img class="screenshot-light" src="/media/dashboard-light.webp" width="1440" height="900" alt={t.viewAlts.overview} decoding="async">
      {:else}
        <img src={'/media/' + viewImages[view] + '.webp'} width="1440" height="900" alt={t.viewAlts[view]} decoding="async">
      {/if}
    </div>
    <div class="showcase-caption"><span>{t.dashboardCaption}</span><a href={docs}>{t.exploreDocs}<Icon name="arrow" width="15" height="15" /></a></div>
  </section>

  <section class="principle shell" aria-labelledby="principle-title">
    <p class="eyebrow">{t.principleLabel}</p>
    <h2 id="principle-title">{t.principleTitle}{' '}<span>{t.principleAccent}</span></h2>
    <p>{t.principleText}</p>
    <div class="principle-facts"><span><Icon name="github" width="16" height="16" />Apache 2.0</span><span><Icon name="services" width="17" height="17" />{t.dockerNative}</span><span><Icon name="deploy" width="17" height="17" />{t.cliIncluded}</span></div>
  </section>

  <section class="product-section shell" aria-labelledby="deploy-title">
    <div class="product-copy">
      <p class="eyebrow">{t.deployLabel}</p>
      <h2 id="deploy-title">{t.deployTitle}</h2>
      <p>{t.deployText}</p>
      <ul>{#each t.deployDetails as detail}<li><Icon name="check" width="16" height="16" />{detail}</li>{/each}</ul>
      <a class="text-link" href={docs + '/pipelines'}>{t.features.deploy.link}<Icon name="arrow" width="16" height="16" /></a>
    </div>
    <figure class="product-image"><img src="/media/deployments.webp" width="1440" height="900" alt={t.deployAlt} loading="lazy" decoding="async"><figcaption>{t.deployShot}</figcaption></figure>
  </section>

  <section class="product-section reverse shell" aria-labelledby="stack-title">
    <div class="product-copy">
      <p class="eyebrow">{t.stackLabel}</p>
      <h2 id="stack-title">{t.stackTitle}</h2>
      <p>{t.stackText}</p>
      <div class="stack-tags"><span>PostgreSQL</span><span>Redis</span><span>MinIO</span><span>n8n</span></div>
      <a class="text-link" href={docs + '/recipes'}>{t.features.services.link}<Icon name="arrow" width="16" height="16" /></a>
    </div>
    <figure class="product-image"><img src="/media/marketplace.webp" width="1440" height="900" alt={t.marketAlt} loading="lazy" decoding="async"><figcaption>{t.marketShot}</figcaption></figure>
  </section>

  <section class="platform shell" id="platform" aria-labelledby="platform-title">
    <div class="section-top">
      <p class="eyebrow">{t.platformLabel}</p>
      <h2 id="platform-title">{t.platformTitle}</h2>
      <p>{t.platformText}</p>
    </div>
    <div class="feature-grid">
      {#each featureKeys as key}
        <article class="feature">
          <div class="feature-top"><Icon name={key} width="21" height="21" /></div>
          <h3>{t.features[key].title}</h3>
          <p>{t.features[key].text}</p>
          <a href={features[key]}>{t.features[key].link}<Icon name="external" width="15" height="15" /></a>
        </article>
      {/each}
    </div>
  </section>

  <section class="closing shell" id="install" aria-labelledby="final-title">
    <div class="closing-inner">
      <p class="eyebrow">{t.finalLabel}</p>
      <h2 id="final-title">{t.finalTitle}</h2>
      <p>{t.finalText}</p>
      <div class="terminal">
        <div class="terminal-head">
          <span><Icon name="deploy" width="15" height="15" />{t.installLabel}</span>
          <button type="button" onclick={copyInstall} aria-label={t.copy}><Icon name={copyResult === 'copied' ? 'check' : 'copy'} width="15" height="15" /><span>{copyResult === 'copied' ? t.copied : t.copy}</span></button>
        </div>
        <pre><span aria-hidden="true">$</span><code>{install}</code></pre>
      </div>
      <p class="install-note">{t.installNote}</p>
      <div class="copy-announcer" aria-live="polite">{copyResult ? t[copyResult] : ''}</div>
      {#if copyResult === 'copyFailed'}<p class="install-note">{t.copyFailed}</p>{/if}
      <a class="text-link" href={installationGuide}>{t.installGuide}<Icon name="arrow" width="16" height="16" /></a>
    </div>
  </section>

  <section class="support shell" aria-labelledby="support-title">
    <div class="support-icon"><Icon name="heart" width="26" height="26" /></div>
    <div>
      <h2 id="support-title">{t.supportTitle}</h2>
      <p>{t.supportText}</p>
    </div>
    <a class="button secondary" href={sponsor}>{t.sponsor}<Icon name="external" width="16" height="16" /></a>
  </section>
</main>

<footer>
  <div class="shell footer-inner">
    <div>
      <a href={locales[active].path} class="brand" data-sveltekit-reload><img class="logo-dark" src="/logo-brand.svg" alt="Startship" width="142" height="32"><img class="logo-light" src="/logo-light.svg" alt="Startship" width="142" height="32"></a>
      <p>{t.footerText}</p>
    </div>
    <div class="footer-group">
      <span>{t.footerProduct}</span>
      <a href={docs}>{t.documentation}</a>
      <a href={guide}>{t.gettingStarted}</a>
      <a href={github + '/releases/latest'}>{t.changelog}</a>
    </div>
    <div class="footer-group">
      <span>{t.footerProject}</span>
      <a href={github}>{t.github}</a>
      <a href={sponsor}>{t.sponsorShort}</a>
      <span class="credit">{t.credit} <a href={developer}>Sammwy</a></span>
    </div>
  </div>
  <div class="shell footer-bottom"><a href={organization}><Icon name="github" width="15" height="15" />{t.org}<Icon name="external" width="14" height="14" /></a></div>
</footer>
