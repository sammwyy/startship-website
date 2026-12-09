<script lang="ts">
  import { onMount } from 'svelte';
  import '@fontsource-variable/inter/latin.css';
  import '@fontsource/instrument-serif/latin-400-italic.css';
  import '#lib/site.css';
  import Icon from '#lib/Icon.svelte';
  import { getGitHubStats } from '#lib/github';
  import { localeCodes, locales, supportedLocale } from '#lib/i18n';
  import type { Locale, Messages } from '#lib/i18n';
  import { developer, docs, github, guide, install, organization, site, sponsor } from '#lib/site';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let preferred = $state<{ locale: Locale; messages: Messages }>();
  let live = $state<Awaited<ReturnType<typeof getGitHubStats>>>();
  let copyResult = $state<'copied' | 'copyFailed'>();
  let copyTimer: ReturnType<typeof setTimeout> | undefined;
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
  const featureKeys = ['traffic', 'workspace', 'operate', 'backups'] as const;
  let selectedShot = $state(0);
  const shots = [
    { image: 'dashboard', label: 'previewDashboard', alt: 'dashboardAlt' },
    { image: 'deployments', label: 'previewDeployments', alt: 'deployAlt' },
    { image: 'environment', label: 'previewEnvironment', alt: 'environmentAlt' },
    { image: 'marketplace', label: 'previewApps', alt: 'marketAlt' }
  ] as const;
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
    return () => clearTimeout(copyTimer);
  });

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
    <a href={locales[active].path} class="brand" data-sveltekit-reload><img src="/logo-brand.svg" alt="Startship" width="155" height="35"></a>
    <nav aria-label={t.nav}>
      <a class="nav-platform" href="#platform">{t.platform}</a>
      <a href={docs}>{t.documentation}<Icon name="external" width="13" height="13" /></a>
      <a class="nav-github" href={github}><Icon name="github" width="17" height="17" />{t.github}</a>
    </nav>
    <div class="language" role="group" aria-label={t.language}>
      {#each localeCodes as locale}
        <a href={locales[locale].path} hreflang={locale} lang={locale} aria-label={locales[locale].name}
          aria-current={active === locale ? 'true' : undefined} onclick={() => rememberLocale(locale)} data-sveltekit-reload>{locales[locale].label}</a>
      {/each}
    </div>
    <a class="header-start" href={guide}>{t.start}<Icon name="external" width="16" height="16" /></a>
  </div>
</header>

<main id="main">
  <section class="hero shell" aria-labelledby="hero-title">
    <div class="hero-copy">
      <p class="eyebrow hero-kicker"><span aria-hidden="true">✳</span>{t.heroLabel}</p>
      <h1 id="hero-title">{t.hero1}<br><em>{t.hero2}</em></h1>
      <p class="lede">{t.heroText}</p>
      <div class="actions">
        <a class="button primary" href={guide}>{t.start}<Icon name="arrow" /></a>
        <a class="text-link" href={github}><Icon name="github" width="18" height="18" />{t.source}<Icon name="external" width="15" height="15" /></a>
      </div>
      <p class="hero-footnote">{t.heroFootnote}</p>
    </div>
    <figure class="orbit">
      <div class="orbit-top"><span>STARTSHIP</span><Icon name="external" width="22" height="22" /></div>
      <img src="/media/orbit.webp" alt="" width="960" height="960" fetchpriority="high">
      <figcaption><span>{t.orbitCaption}</span><span aria-hidden="true">↗</span></figcaption>
    </figure>
  </section>

  <section class="install shell" aria-label={t.installLabel}>
    <div class="install-title"><Icon name="deploy" width="20" height="20" /><span>{t.installLabel}</span></div>
    <div class="terminal">
      <pre><span aria-hidden="true">$</span><code>{install}</code></pre>
      <button type="button" onclick={copyInstall} aria-label={t.copy}>
        <Icon name={copyResult === 'copied' ? 'check' : 'copy'} width="17" height="17" />
        <span>{copyResult === 'copied' ? t.copied : t.copy}</span>
      </button>
    </div>
    <div class="install-meta">
      <p>{t.installNote} <a href={guide}>{t.installGuide}<Icon name="external" width="12" height="12" /></a></p>
      <div class="repo">
        <a href={github + '/releases/latest'}>{t.release}{#if release}<strong>{release}</strong>{/if}<Icon name="external" width="12" height="12" /></a>
        <a href={github + '/stargazers'}><Icon name="star" width="13" height="13" />{#if stars !== null}<strong>{new Intl.NumberFormat(active).format(stars)}</strong>{/if}{t.stars}</a>
      </div>
    </div>
    <div class="copy-announcer" aria-live="polite">{copyResult ? t[copyResult] : ''}</div>
    {#if copyResult === 'copyFailed'}<p class="copy-error">{t.copyFailed}</p>{/if}
  </section>

  <section class="product shell" id="platform" aria-labelledby="product-title">
    <div class="section-heading">
      <div><p class="eyebrow">{t.productLabel}</p><h2 id="product-title">{t.productTitle}<br><em>{t.productTitleAccent}</em></h2></div>
      <p class="section-intro">{t.productText}</p>
    </div>
    <div class="preview-bar">
      <div class="preview-controls" role="group" aria-label={t.previewLabel}>
        {#each shots as shot, index}
          <button type="button" aria-pressed={selectedShot === index} onclick={() => { selectedShot = index; }}>{t[shot.label]}</button>
        {/each}
      </div>
      <span class="preview-note">{t.previewNote}</span>
    </div>
    <figure class="dashboard">
      <div class="dashboard-frame">
        <img src={'/media/' + shots[selectedShot].image + '.webp'} width="1440" height="900" alt={t[shots[selectedShot].alt]} loading="lazy" decoding="async">
      </div>
      <figcaption><span>{t[shots[selectedShot].label]}</span><span>{t.dashboardCaption}</span></figcaption>
    </figure>
  </section>

  <section class="story shell" aria-labelledby="deploy-title">
    <div class="story-copy">
      <p class="eyebrow">{t.deployLabel}</p>
      <h2 id="deploy-title">{t.deployTitle}<br><em>{t.deployAccent}</em></h2>
      <p>{t.features.deploy.text}</p>
      <a class="text-link" href={features.deploy}>{t.features.deploy.link}<Icon name="external" width="17" height="17" /></a>
      <div class="build-methods"><span>Dockerfile</span><span>Nixpacks</span><span>Buildpacks</span></div>
    </div>
    <figure class="story-image deployment-image"><img src="/media/deployments.webp" width="1440" height="900" alt={t.deployAlt} loading="lazy" decoding="async"><figcaption>{t.deployShot}</figcaption></figure>
  </section>

  <section class="story story-reverse shell" aria-labelledby="services-title">
    <div class="story-copy">
      <p class="eyebrow">{t.servicesLabel}</p>
      <h2 id="services-title">{t.servicesTitle}<br><em>{t.servicesAccent}</em></h2>
      <p>{t.features.services.text}</p>
      <a class="text-link" href={features.services}>{t.features.services.link}<Icon name="external" width="17" height="17" /></a>
    </div>
    <figure class="story-image marketplace-image"><img src="/media/marketplace.webp" width="1440" height="900" alt={t.marketAlt} loading="lazy" decoding="async"><figcaption>{t.marketShot}</figcaption></figure>
  </section>

  <section class="platform shell" aria-labelledby="platform-title">
    <div class="section-heading">
      <div><p class="eyebrow">{t.platformLabel}</p><h2 id="platform-title">{t.platformTitle}<br><em>{t.platformTitleAccent}</em></h2></div>
      <p class="section-intro">{t.platformText}</p>
    </div>
    <div class="feature-list">
      {#each featureKeys as key}
        <article class="feature">
          <Icon name={key} width="25" height="25" />
          <div><h3>{t.features[key].title}</h3><p>{t.features[key].text}</p><a href={features[key]}>{t.features[key].link}<Icon name="external" width="14" height="14" /></a></div>
        </article>
      {/each}
    </div>
  </section>

  <section class="closing" aria-labelledby="final-title">
    <div class="shell closing-inner">
      <div><p class="eyebrow">{t.finalLabel}</p><h2 id="final-title">{t.finalTitle}<br><em>{t.finalTitleAccent}</em></h2></div>
      <div class="closing-action"><p>{t.finalText}</p><a class="button primary" href={guide}>{t.start}<Icon name="arrow" /></a><a class="text-link" href={docs}>{t.readDocs}<Icon name="external" width="15" height="15" /></a></div>
      <span class="closing-star" aria-hidden="true">✳</span>
    </div>
  </section>

  <section class="support shell" aria-labelledby="support-title">
    <Icon name="heart" width="28" height="28" />
    <div><h2 id="support-title">{t.supportTitle}</h2><p>{t.supportText}</p></div>
    <a class="text-link" href={sponsor}>{t.sponsor}<Icon name="external" width="17" height="17" /></a>
  </section>
</main>

<footer>
  <div class="shell footer-inner">
    <div><a href={locales[active].path} class="brand" data-sveltekit-reload><img src="/logo-brand.svg" alt="Startship" width="155" height="35"></a><p>{t.footerText}</p><p class="credit">{t.credit} <a href={developer}>Sammwy<Icon name="external" width="12" height="12" /></a></p></div>
    <div class="footer-group"><h3>{t.footerProduct}</h3><a href={docs}>{t.documentation}</a><a href={guide}>{t.gettingStarted}</a><a href={github + '/releases/latest'}>{t.changelog}</a></div>
    <div class="footer-group"><h3>{t.footerProject}</h3><a href={github}>{t.github}</a><a href={sponsor}>{t.sponsorShort}</a><a href="/llms.txt">llms.txt<Icon name="external" width="12" height="12" /></a></div>
  </div>
  <div class="shell footer-bottom"><span>© {new Date().getFullYear()} Startship · Apache 2.0</span><a href={organization}><Icon name="github" width="14" height="14" />{t.org}<Icon name="external" width="13" height="13" /></a></div>
</footer>
