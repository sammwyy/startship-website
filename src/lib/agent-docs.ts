import { localeCodes, locales } from './i18n';
import { docs, github, guide, install, installationGuide, productVersion, site, sponsor } from './site';

async function landingPages(includePlatformDetails = false) {
  const pages = await Promise.all(localeCodes.map(async (code) => {
    const { label, path, load } = locales[code];
    const { description, platformText } = await load();
    return `- [Landing page (${label})](${site + path}): ${description}${includePlatformDetails ? ` ${platformText}` : ''}`;
  }));
  return pages.join('\n');
}

export const index = async () => `# Startship

## Start here

${await landingPages()}
- [Getting started](${guide}): Deploy a project, add a domain, and connect services.
- [Installation (${productVersion})](${installationGuide}): Linux/systemd, Docker Compose, and source builds.
- [Source and releases](${github}): Apache-2.0 source code, issues, and release assets.
- [Full agent reference](${site}/llms-full.txt): Product overview, quick install, and documentation index.

## Reference

- [Documentation](${docs}/)
- [Pipelines](${docs}/pipelines)
- [CLI](${docs}/cli)
- [Backups](${docs}/backups)
`;

export const full = async () => `# Startship

The Go daemon (\`startshipd\`) embeds the dashboard, serves the API, and sends live updates over WebSockets. Use the browser or the \`startship\` CLI.

## Landing pages

${await landingPages(true)}

## Quick install (${productVersion})

Use a Linux amd64 or arm64 host with systemd, Git, curl, Docker Engine, and Docker Buildx. Review the [installer](${github}/blob/${productVersion}/install.sh) before running it as root. The dashboard listener should stay private; use the host locally or connect through a private tunnel.

    ${install}

The installer starts the \`startship-postgres\` container without networking. The daemon connects through a Unix socket; the installer saves the generated password in \`/etc/startship/database/password\` and reuses it on reinstall. This database is separate from any PostgreSQL service you provision for an app.

Inspect daemon logs with \`sudo journalctl -u startshipd\` for initial sign-in details. Change the temporary password after sign-in. See the [installation guide](${installationGuide}) for prerequisites, options, Docker Compose, and source builds. Follow [Getting started](${guide}) for a complete walkthrough.

## Deployment

A workspace groups projects, services, networking, and access. A project uses one Git repository or ZIP source and can manage multiple components in a single release. Select a Dockerfile, Nixpacks, or Buildpacks (Linux amd64 only for Buildpacks), and configure build, test, and deploy stages. Use GitHub events to automate deploys and opt into branch previews. Readiness checks keep the previous healthy release serving when a release fails. Route hostnames and paths through the application router over HTTPS, using Let's Encrypt or your own certificates.

## Operations

Run managed engines such as PostgreSQL, Redis, and S3-compatible SeaweedFS. Install self-hosted apps from recipe catalogs, connect workloads privately, and use persistent volumes and scheduled backups. Control access with platform, workspace, and project roles. Monitor build output, logs, routed requests, and uptime. Configure workspace firewall and WAF policies. Optional Docker execution nodes support selected workload types; consult the node guide for limits.

## Documentation

- [Documentation home](${docs}/)
- [Pipelines and build engines](${docs}/pipelines)
- [CLI](${docs}/cli)
- [App recipes](${docs}/recipes)
- [Backups](${docs}/backups)
- [Execution nodes](${docs}/agents)
- [Firewall](${docs}/firewall)
- [Project source](${github})
- [Latest release](${github}/releases/latest)
- [GitHub Sponsors](${sponsor})
`;
