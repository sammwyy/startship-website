import type { EntryGenerator, PageServerLoad } from './$types';
import { getGitHubStats } from '#lib/github';
import { localeCodes, locales, supportedLocale } from '#lib/i18n';
import { github, repository } from '#lib/site';
import { error } from '@sveltejs/kit';

export const entries: EntryGenerator = () =>
  localeCodes.map((locale) => locale === 'en' ? {} : { locale });

async function getBuildStats() {
  const stats = await getGitHubStats();

  async function fallback<T>(url: string, read: (response: Response) => Promise<T | null>) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
      return response.ok ? await read(response) : null;
    } catch {
      return null;
    }
  }

  const [stars, release] = await Promise.all([
    stats.stars ?? fallback(`https://img.shields.io/github/stars/${repository}.json`, async (response) => {
      const { value } = await response.json();
      return typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : null;
    }),
    stats.release ?? fallback(`${github}/releases/latest`, async (response) => {
      const tagPath = `${github}/releases/tag/`;
      return response.url.startsWith(tagPath) ? decodeURIComponent(response.url.slice(tagPath.length)) : null;
    })
  ]);

  return { stars, release };
}

let buildStats: ReturnType<typeof getBuildStats> | undefined;

export const load: PageServerLoad = async ({ params }) => {
  const locale = params.locale ? supportedLocale(params.locale) : 'en';
  if (!locale || (params.locale && locales[locale].path !== `/${params.locale}/`)) {
    error(404, 'Not found');
  }

  const [messages, stats] = await Promise.all([
    locales[locale].load(),
    buildStats ??= getBuildStats()
  ]);

  return { locale, messages, stats };
};
