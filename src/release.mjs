export const repo = 'https://github.com/sammwyy/startship';
export const latestReleaseURL = `${repo}/releases/latest`;
export const latestReleaseAPI = 'https://api.github.com/repos/sammwyy/startship/releases/latest';
export const releaseCacheKey = 'startship-latest-stable-release';
export const releaseCacheTTL = 5 * 60 * 1000;

/** @param {unknown} data */
export function stableRelease(data) {
  if (!data || typeof data !== 'object' ||
      !('draft' in data) || data.draft !== false ||
      !('prerelease' in data) || data.prerelease !== false ||
      !('tag_name' in data) || typeof data.tag_name !== 'string' ||
      !/^[a-zA-Z0-9][a-zA-Z0-9._+-]{0,99}$/.test(data.tag_name)) return null;
  return { version: data.tag_name, url: `${repo}/releases/tag/${encodeURIComponent(data.tag_name)}` };
}

/**
 * Resolve at visit time, never at build time. An expired or unavailable cache
 * must not preserve an old version when GitHub is unavailable.
 * @param {{ fetcher?: typeof fetch, storage?: Pick<Storage, 'getItem' | 'setItem'>, now?: () => number }} [options]
 */
export async function getLatestRelease({ fetcher = fetch, storage, now = Date.now } = {}) {
  try {
    const cached = JSON.parse(storage?.getItem(releaseCacheKey) ?? 'null');
    const age = now() - cached?.fetchedAt;
    const release = stableRelease(cached?.data);
    if (release && age >= 0 && age < releaseCacheTTL) return release;
  } catch { /* Storage can be blocked or contain data from an older format. */ }

  try {
    const response = await fetcher(latestReleaseAPI, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const release = stableRelease(data);
    if (!release) return null;
    try {
      storage?.setItem(releaseCacheKey, JSON.stringify({
        fetchedAt: now(),
        data: { tag_name: release.version, draft: false, prerelease: false },
      }));
    } catch { /* A successful response still works without persistent storage. */ }
    return release;
  } catch {
    // Keep the localized /releases/latest link for offline, timeout, or rate limits.
    return null;
  }
}
