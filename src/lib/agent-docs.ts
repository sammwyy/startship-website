import { docs, github, guide, install, site, sponsor } from './site';

export const index = `# Startship

> Startship is a self-hosted, open-source deployment platform for web apps, APIs, and static sites on Docker.

## Start here

- [Landing page](${site}/)
- [Getting started](${guide}): Deploy a project, add a domain, and connect services.
- [Installation](${github}/blob/main/INSTALL.md): Linux/systemd, Docker Compose, and source builds.
- [Source and releases](${github}): Apache-2.0 source code, issues, and release assets.
- [Full agent reference](${site}/llms-full.txt): Product overview, quick install, and documentation index.

## Reference

- [Documentation](${docs}/)
- [Pipelines](${docs}/pipelines)
- [CLI](${docs}/cli)
- [Backups](${docs}/backups)
`;

export const full = `# Startship

Startship is an open-source self-hosted deployment platform. It builds apps, APIs, and static sites from Git repositories or ZIP uploads. Run workloads on infrastructure you control using Docker. The Go control plane (startshipd) embeds a browser dashboard and API, stores its platform state in SQLite, and sends live updates over WebSockets. Use the browser or the startship CLI.

## Quick install

Use a Linux amd64 or arm64 host with systemd, Git, curl, Docker Engine, and Docker Buildx. Download and review the installer before running it as root. The dashboard listener should stay private; use the host locally or connect through a private tunnel.

    ${install}

Inspect daemon logs with \`sudo journalctl -u startshipd\` for initial sign-in details. Change the temporary password after sign-in. See the [installation guide](${github}/blob/main/INSTALL.md) for prerequisites, options, Docker Compose, and source builds. Follow [Getting started](${guide}) for a complete walkthrough.

## Deployment

A workspace groups projects, services, networking, and access. A project uses one Git repository or ZIP source and can manage multiple components in a single release. Select a Dockerfile, Nixpacks, or Buildpacks (Linux amd64), and configure build, test, and deploy stages. Use GitHub events to automate deploys and preview branches. Readiness checks keep the previous healthy release serving when a release fails. Route hostnames and paths through the application router over HTTPS, using Let's Encrypt or your own certificates.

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
