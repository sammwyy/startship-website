import { copy, docs, guides, release, repo, sponsor, upgradeGuide } from './content';
import { groups } from './features';
import catalog from './catalog.json';
import { languages, meta, routes, views } from './routes';
import { mcpJSON, onboarding, setupCommands } from './onboarding';

const site = 'https://startship.sh';
const link = (name: string, url: string, description = '') => `- [${name}](${url})${description ? `: ${description}` : ''}`;

export const llmsIndex = [
  '# Startship',
  '',
  '> Open-source, self-hosted deployment platform. Build and deploy from Git or ZIP on your own Docker host; operate through the dashboard, CLI, API, or MCP.',
  '',
  `The product website is ${site}. The canonical documentation is ${docs}. The website is available in English and Spanish; the full technical guides live on the documentation site.`,
  '',
  '## Website',
  ...views.flatMap(view => languages.map(lang => link(`${meta[lang][view].name} (${lang})`, `${site}${routes[view][lang]}`, meta[lang][view].description))),
  link('Setup and MCP basics', `${site}/#get-started`, 'Host requirements, install commands, first sign-in, first deployment, and MCP client configuration.'),
  '',
  '## Documentation',
  link('Documentation home', docs),
  link('Installation', guides.install, 'systemd, Docker Compose, source builds, private access, upgrades, and uninstalling.'),
  link('First deployment', guides.firstDeployment, 'Connect a repository, build, inspect the release, and route a domain.'),
  link('MCP and access tokens', guides.mcp, 'Streamable HTTP endpoint, scoped tokens, client configuration, and tools.'),
  link('Daemon configuration', guides.configuration),
  link('CLI commands', guides.cli),
  '',
  '## Full text and project',
  link('Full website text', `${site}/llms-full.txt`, 'Self-contained bilingual product overview, setup and MCP basics, capabilities, FAQ, and catalog. Not a replacement for the technical documentation.'),
  link('Documentation index for models', `${docs}/llms.txt`),
  link('Full documentation text', `${docs}/llms-full.txt`),
  link('Source code', repo),
  link('Website sitemap', `${site}/sitemap.xml`),
  '',
].join('\n');

export const llmsFull = [
  '# Startship — website full text',
  '',
  `Website: ${site}\nDocumentation: ${docs}\nSource: ${repo}\nRelease: [${release.version}](${release.url})`,
  '',
  'This document covers the landing site in English and Spanish, including basic installation and MCP guidance. For detailed or updated operations, follow the linked canonical documentation. MCP connects to a user-operated Startship instance, not startship.sh or docs.startship.sh.',
  '',
  ...languages.flatMap(lang => {
    const t = copy[lang];
    const setup = onboarding[lang];
    return [
      `# ${lang === 'en' ? 'English' : 'Español'}`,
      '',
      ...views.map(view => link(meta[lang][view].title, `${site}${routes[view][lang]}`, meta[lang][view].description)),
      '',
      `## ${t.title}`, t.description, '', t.intro, '', t.architecture, '', t.license, '',
      `## ${setup.eyebrow}`, `Source: ${site}${routes.home[lang]}#get-started`, '', setup.intro, '', setup.requirements, '',
      '```sh', setupCommands[lang], '```', '',
      ...setup.steps.flatMap(step => [`### ${step.title}`, step.text, link('Guide', step.href), '']),
      `### ${lang === 'en' ? 'Docker Compose alternative' : 'Alternativa con Docker Compose'}`,
      lang === 'en'
        ? 'Install Docker Engine with the Compose plugin and Git. The checkout builds the daemon image and provisions private PostgreSQL for state. The host Docker socket is mounted; only grant trusted users access. On a remote host, use a private tunnel to the loopback dashboard port.'
        : 'Instala Docker Engine con el complemento Compose y Git. El repositorio compila el daemon y aprovisiona PostgreSQL privado. Se monta el socket Docker del servidor; limita el acceso a personas de confianza. Usa un túnel privado para acceder al puerto local del panel si el servidor es remoto.',
      '', '```sh', `git clone ${repo}.git`, 'cd startship', 'docker compose up --build -d', 'docker compose logs startship', '```', '',
      link(t.guide, guides.install), '',
      `### ${t.upgradeTitle}`, t.upgradeWarning, link(t.upgradeLink, upgradeGuide), '',
      `## MCP — ${setup.mcpTitle}`, `Source: ${site}${routes.install[lang]}#mcp`, '',
      setup.mcpIntro, '', setup.mcpToken, '', '```json', mcpJSON, '```', '', setup.mcpReplace, '', setup.mcpTools, '', link(setup.mcpLink, guides.mcp), '',
      `## ${t.capabilities}`,
      ...groups.flatMap(group => [`### ${group[lang]}`, ...group.features.map(feature => `- **${feature[lang][0]}**: ${feature[lang][1]}`), '']),
      `## ${t.questions}`, ...t.answers.flatMap(([question, answer]) => [`### ${question}`, answer, '']),
      `## ${t.catalog}`, `Source: ${site}${routes.catalog[lang]}`, '',
      ...catalog.recipes.map(item => `- ${item.name} (${item.category})`),
      ...catalog.services.map(item => `- ${item.name} (${item.category})`), '',
      `## ${t.support}`, link('GitHub Sponsors', sponsor), link('Issues', `${repo}/issues`), link('Contribute', `${repo}/pulls`), '',
    ];
  }),
  '## Continue reading',
  link('Full installation guide', guides.install),
  link('First deployment guide', guides.firstDeployment),
  link('MCP and token reference', guides.mcp),
  link('Complete documentation', docs),
  link('Documentation full text', `${docs}/llms-full.txt`),
  link('Back to the website', site),
  '',
].join('\n');
