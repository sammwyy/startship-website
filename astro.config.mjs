import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import { syncBranding } from './scripts/branding.mjs';

export default defineConfig({
  site: 'https://startship.sh',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [{
    name: 'startship-branding',
    hooks: {
      'astro:config:setup': async ({ config, command, isRestart, logger }) => {
        if (command === 'preview' || isRestart) return;
        await syncBranding({
          root: fileURLToPath(config.root),
          offline: command === 'sync' || process.env.STARTSHIP_BRANDING_OFFLINE === '1',
          log: logger,
        });
      },
    },
  }],
});
