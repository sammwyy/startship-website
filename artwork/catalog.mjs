// Refresh the local catalog snapshot from a Startship checkout, never at build time.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import * as icons from 'simple-icons';

const source = resolve(process.argv[2] ?? '../startship', 'registry');
const featured = ['gitea', 'gitlab', 'n8n', 'nextcloud', 'wordpress', 'jellyfin', 'ghost', 'mattermost',
  'postgresql', 'redis', 'mongodb', 'rabbitmq', 'grafana', 'mysql', 'clickhouse', 'prometheus'];
const names = new Map(Object.values(icons).map(i => [i.slug, i]));
const aliases = {
  'adguard-home': 'adguard', 'drone-ci': 'drone', 'jitsi-meet': 'jitsi',
  'matrix-synapse': 'matrix', 'opentelemetry-collector': 'opentelemetry',
  cassandra: 'apachecassandra', couchdb: 'apachecouchdb', kafka: 'apachekafka',
  pulsar: 'apachepulsar', solr: 'apachesolr', mosquitto: 'eclipsemosquitto',
};
const symbols = [];
const data = {};

for (const file of ['recipes', 'services']) {
  const { recipes, engines } = JSON.parse(await readFile(resolve(source, `${file}.json`), 'utf8'));
  const rank = item => featured.includes(item.id) ? featured.indexOf(item.id) : featured.length;
  data[file] = (recipes ?? engines).sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name)).map(item => {
    const { id, name, category } = item;
    const icon = names.get(aliases[item.logo] ?? item.logo.replaceAll('-', ''));
    if (icon) {
      symbols.push(`<symbol id="${id}" viewBox="0 0 24 24"><path d="${icon.path}"/></symbol>`);
    }
    return { id, name, category, color: icon ? `#${icon.hex}` : null };
  });
}
await writeFile(new URL('../public/catalog.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join('\n')}\n</svg>\n`);
await writeFile(new URL('../src/catalog.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
