import { repository } from './site';

const api = `https://api.github.com/repos/${repository}`;

export async function getGitHubStats(fetcher: typeof fetch = fetch) {
  async function read<T>(url: string): Promise<T | undefined> {
    try {
      const response = await fetcher(url, { signal: AbortSignal.timeout(3000) });
      return response.ok ? await response.json() : undefined;
    } catch {
      return undefined;
    }
  }

  const [repo, release] = await Promise.all([
    read<{ stargazers_count?: number }>(api),
    read<{ tag_name?: string }>(`${api}/releases/latest`)
  ]);

  return {
    stars: typeof repo?.stargazers_count === 'number' ? repo.stargazers_count : null,
    release: typeof release?.tag_name === 'string' ? release.tag_name : null
  };
}
