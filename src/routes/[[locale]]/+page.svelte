<script lang="ts">
  import { onMount } from 'svelte';
  import '@fontsource-variable/inter';
  import '@fontsource-variable/space-grotesk';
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
  const featureKeys = Object.keys(features) as (keyof typeof features)[];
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
    <a href={locales[active].path} class="brand" data-sveltekit-reload><img src="/logo-brand.svg" alt="Startship" width="122" height="28"></a>
    <nav aria-label={t.nav}>
      <a class="nav-platform" href="#platform">{t.platform}</a>
      <a href={docs}>{t.documentation}<Icon name="external" width="13" height="13" /></a>
      <a href={github} aria-label={t.github}><Icon name="github" width="19" height="19" /></a>
    </nav>
    <div class="language" role="group" aria-label={t.language}>
      {#each localeCodes as locale}
        <a href={locales[locale].path} hreflang={locale} lang={locale} aria-label={locales[locale].name}
          aria-current={active === locale ? 'true' : undefined} onclick={() => rememberLocale(locale)} data-sveltekit-reload>{locales[locale].label}</a>
      {/each}
    </div>
  </div>
</header>

<main id="main">
  <section class="hero shell" aria-labelledby="hero-title">
    <div class="hero-copy">
      <p class="eyebrow hero-kicker">{t.heroLabel}</p>
      <h1 id="hero-title">{t.hero1}<br><span>{t.hero2}</span></h1>
      <p class="lede">{t.heroText}</p>
      <div class="actions">
        <a class="button primary" href={guide}>{t.start}<Icon name="arrow" /></a>
        <a class="button secondary" href={github}><Icon name="github" width="17" height="17" />{t.source}</a>
      </div>
    </div>

    <div class="orbit" aria-hidden="true">
      <div class="orbit-image"></div>
      <div class="orbit-cross cross-top">+</div>
      <div class="orbit-cross cross-bottom">+</div>
      <div class="orbit-index">{t.orbit} <span>—</span> 001</div>
      <div class="orbit-caption">{t.orbitCaption}</div>
    </div>

    <div class="install">
      <div class="terminal">
        <div class="terminal-head">
          <span><Icon name="deploy" width="16" height="16" /> {t.installLabel}</span>
          <button type="button" onclick={copyInstall} aria-label={t.copy}>
            <Icon name={copyResult === 'copied' ? 'check' : 'copy'} width="15" height="15" />
            <span>{copyResult === 'copied' ? t.copied : t.copy}</span>
          </button>
        </div>
        <pre><span aria-hidden="true">$</span><code>{install}</code></pre>
      </div>
      <p class="install-note">{t.installNote} <a href={github + '/blob/main/INSTALL.md'}>{t.installGuide}<Icon name="external" width="13" height="13" /></a></p>
      <div class="copy-announcer" aria-live="polite">{copyResult ? t[copyResult] : ''}</div>
      {#if copyResult === 'copyFailed'}<p class="install-note">{t.copyFailed}</p>{/if}
    </div>

    <div class="repo">
      <a href={github + '/releases/latest'}><span>{t.release}</span>{#if release}<strong>{release}</strong>{/if}<Icon name="external" width="14" height="14" /></a>
      <a href={github + '/stargazers'}><Icon name="star" width="15" height="15" /><span>{t.stars}</span>{#if stars !== null}<strong>{new Intl.NumberFormat(active).format(stars)}</strong>{/if}</a>
    </div>
  </section>

  <figure class="dashboard shell">
    <figcaption class="figure-label"><span>{t.figure} <b>—</b> {t.dashboardLabel}</span><span class="figure-line"></span><span aria-hidden="true">01 / 03</span></figcaption>
    <div class="dashboard-frame">
      <img src="/media/dashboard.webp" width="1660" height="1038" alt={t.dashboardAlt} decoding="async">
    </div>
  </figure>

  <section class="platform shell" id="platform" aria-labelledby="platform-title">
    <div class="section-top">
      <p class="eyebrow">{t.platformLabel}</p>
      <h2 id="platform-title">{t.platformTitle}</h2>
      <p>{t.platformText}</p>
    </div>
    <div class="feature-grid">
      {#each featureKeys as key, index}
        <article class="feature">
          <div class="feature-top"><Icon name={key} width="24" height="24" /><span>0{index + 1}</span></div>
          <h3>{t.features[key].title}</h3>
          <p>{t.features[key].text}</p>
          <a href={features[key]}>{t.features[key].link}<Icon name="external" width="15" height="15" /></a>
        </article>
      {/each}
    </div>
  </section>

  <section class="product shell" aria-labelledby="product-title">
    <div class="section-top">
      <p class="eyebrow">{t.productLabel}</p>
      <h2 id="product-title">{t.productTitle}</h2>
      <p>{t.productText}</p>
    </div>
    <div class="shots">
      <figure>
        <img src="/media/deployments.webp" width="1200" height="450" alt={t.deployAlt} loading="lazy" decoding="async">
        <figcaption><span aria-hidden="true">02 /</span> {t.deployShot}</figcaption>
      </figure>
      <figure>
        <img src="/media/marketplace.webp" width="1200" height="544" alt={t.marketAlt} loading="lazy" decoding="async">
        <figcaption><span aria-hidden="true">03 /</span> {t.marketShot}</figcaption>
      </figure>
    </div>
  </section>

  <section class="closing shell" aria-labelledby="final-title">
    <div class="closing-inner">
      <p class="eyebrow">{t.finalLabel}</p>
      <h2 id="final-title">{t.finalTitle}</h2>
      <p>{t.finalText}</p>
      <a class="button primary" href={guide}>{t.start}<Icon name="arrow" /></a>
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
      <a href={locales[active].path} class="brand" data-sveltekit-reload><img src="/logo-brand.svg" alt="Startship" width="122" height="28"></a>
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
