<script lang="ts">
  import type { SVGAttributes } from 'svelte/elements';

  const paths = {
    arrow: 'M4 12h15m-6-6 6 6-6 6',
    external: 'M7 17 17 7M7 7h10v10',
    copy: 'M9 9h11v11H9zM15 5V4H4v11h1',
    check: 'm5 12 4 4L19 6',
    sun: 'M12 3v1m0 16v1M3 12h1m16 0h1M5.6 5.6l.7.7m11.4 11.4.7.7M5.6 18.4l.7-.7M17.7 6.3l.7-.7M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    moon: 'M20.5 13.1A8.5 8.5 0 0 1 10.9 3.5 8.5 8.5 0 1 0 20.5 13.1Z',
    star: 'm12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z',
    deploy: 'M4 6h16v12H4zM8 10l2 2-2 2m5 0h3',
    services: 'm12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm-8 4.5 8 4.5 8-4.5M12 12v9',
    traffic: 'M12 21s7-3 7-9V6l-7-3-7 3v6c0 6 7 9 7 9Zm-3-9 2 2 4-4',
    workspace: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    operate: 'M3 12h4l3-7 4 14 3-7h4',
    backups: 'M12 8v8m-3-3 3 3 3-3M4 5h16v3H4zM5 8v11h14V8',
    heart: 'M20.8 8.7c0 4.3-8.8 9.8-8.8 9.8S3.2 13 3.2 8.7c0-4.1 5.5-5.5 8.8-1.5 3.3-4 8.8-2.6 8.8 1.5Z'
  };
  let { name, ...rest }: SVGAttributes<SVGSVGElement> & { name: keyof typeof paths | 'github' } = $props();
</script>

<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
  {#if name === 'github'}
    <path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.68c-2.78.61-3.37-1.18-3.37-1.18-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.57c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>
  {:else}
    <path d={paths[name]} stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
  {/if}
</svg>
