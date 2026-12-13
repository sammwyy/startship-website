import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getLatestRelease, latestReleaseAPI, releaseCacheKey, releaseCacheTTL, stableRelease } from '../src/release.mjs';

const published = tag_name => ({ tag_name, draft: false, prerelease: false });
const response = data => async () => Response.json(data);
const memory = () => {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
};

test('stable releases use the returned tag and a repository-owned URL', () => {
  assert.deepEqual(stableRelease({ ...published('v1.2.3'), html_url: 'https://untrusted.example' }), {
    version: 'v1.2.3', url: 'https://github.com/sammwyy/startship/releases/tag/v1.2.3',
  });
  for (const data of [null, {}, published(''), published('../other'), published('<img>'),
    { ...published('v1.2.3'), draft: true }, { ...published('v2.0.0-rc.1'), prerelease: true }]) {
    assert.equal(stableRelease(data), null);
  }
});

test('a release published after the website build updates both the label and URL', async () => {
  const storage = memory();
  let timestamp = 1000;
  let tag = 'v1.0.0';
  let calls = 0;
  const fetcher = async (url, options) => {
    calls++;
    assert.equal(url, latestReleaseAPI);
    assert.ok(options.signal instanceof AbortSignal);
    return Response.json(published(tag));
  };
  const load = () => getLatestRelease({ storage, fetcher, now: () => timestamp });
  assert.equal((await load()).version, 'v1.0.0');
  tag = 'v1.1.0';
  timestamp += releaseCacheTTL - 1;
  assert.equal((await load()).version, 'v1.0.0');
  assert.equal(calls, 1, 'fresh cache avoids additional GitHub requests');
  timestamp++;
  assert.deepEqual(await load(), { version: 'v1.1.0', url: 'https://github.com/sammwyy/startship/releases/tag/v1.1.0' });
  assert.equal(calls, 2);
});

test('network failure, rate limits, timeouts, and malformed data leave the evergreen fallback', async () => {
  const failures = [
    async () => { throw new TypeError('offline'); },
    async () => { throw new DOMException('timeout', 'TimeoutError'); },
    async () => new Response('', { status: 429 }),
    async () => new Response('', { status: 500 }),
    async () => new Response('{'),
    response({ ...published('v2.0.0-rc.1'), prerelease: true }),
    response({ ...published('v2.0.0'), draft: true }),
    response({ tag_name: 42 }),
  ];
  for (const fetcher of failures) assert.equal(await getLatestRelease({ fetcher }), null);
});

test('an expired cached release is not shown when GitHub fails', async () => {
  const storage = memory();
  storage.setItem(releaseCacheKey, JSON.stringify({ fetchedAt: 0, data: published('v1.0.0') }));
  assert.equal(await getLatestRelease({ storage, now: () => releaseCacheTTL, fetcher: async () => new Response('', { status: 429 }) }), null);
});

test('blocked, corrupt, or future-dated storage never prevents a current release from loading', async () => {
  const corrupt = memory();
  corrupt.setItem(releaseCacheKey, 'not json');
  const future = memory();
  future.setItem(releaseCacheKey, JSON.stringify({ fetchedAt: 2000, data: published('v1.0.0') }));
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  for (const storage of [corrupt, future, blocked]) {
    const release = await getLatestRelease({ storage, now: () => 1000, fetcher: response(published('v1.1.0')) });
    assert.equal(release.version, 'v1.1.0');
  }
});
