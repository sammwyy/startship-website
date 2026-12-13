import {
  Activity, Bell, Bot, Boxes, DatabaseBackup, FileCode, FileKey, FolderOpen, Gauge,
  GitCompare, GitFork, GitPullRequest, Globe, HardDrive, Layers, ListChecks, Map,
  Moon, Network, PackageCheck, Route, Server, ShieldCheck, Terminal, Users, Workflow,
} from '@lucide/astro';

export const groups = [
  {
    en: 'Build & release', es: 'Despliegues', icon: GitFork,
    features: [
      {
        icon: Boxes,
        en: ['Monorepos and Compose', 'Deploy several detected components together, or use your Compose file and choose which service gets the HTTP route.'],
        es: ['Monorepos y Compose', 'Despliega varios componentes detectados a la vez o usa tu archivo de Compose y elige qué servicio recibe el tráfico HTTP.'],
      },
      {
        icon: Layers,
        en: ['Build engines', 'Use a Dockerfile, Nixpacks, or Buildpacks on Linux amd64. Serve static build output directly without an app container.'],
        es: ['Motores de compilación', 'Usa Dockerfile, Nixpacks o Buildpacks en Linux amd64. Publica los archivos estáticos directamente, sin un contenedor de aplicación.'],
      },
      {
        icon: GitPullRequest,
        en: ['Branch previews', 'Filter GitHub pushes by branch or changed paths. Share a preview with reviewers and retire it automatically when the pull request closes.'],
        es: ['Vistas previas por rama', 'Filtra los cambios de GitHub por rama o ruta. Comparte una vista previa con el equipo y retírala automáticamente al cerrar la pull request.'],
      },
      {
        icon: GitCompare,
        en: ['Promote without rebuilding', 'Move tested images or files from staging to compatible production environments. Keep production routes, secrets, and limits in place.'],
        es: ['Publica sin recompilar', 'Lleva las imágenes o archivos probados a un entorno de producción compatible. Conserva las rutas, los secretos y los límites de producción.'],
      },
      {
        icon: Route,
        en: ['Canary releases · Prototype', 'On supported local projects, send a fraction of traffic to a new version. Compare latency and roll back automatically on high error rates.'],
        es: ['Despliegue canary · Prototipo', 'En proyectos locales compatibles, envía parte del tráfico a una versión nueva. Compara la latencia y revierte automáticamente si hay demasiados errores.'],
      },
      {
        icon: PackageCheck,
        en: ['Build Bot', 'Build a CLI or package a library without deploying it. Publish versioned artifacts with checksums or attach them to a GitHub release.'],
        es: ['Build Bot', 'Compila una CLI o empaqueta una biblioteca sin desplegarla. Publica archivos versionados con sumas de verificación o adjúntalos a una versión en GitHub.'],
      },
    ],
  },
  {
    en: 'Infrastructure', es: 'Infraestructura', icon: Server,
    features: [
      {
        icon: Globe,
        en: ['Domains and HTTPS', 'Route requests by hostname and path. Issue certificates with Let’s Encrypt or use your own and redirect HTTP to HTTPS.'],
        es: ['Dominios y HTTPS', 'Dirige solicitudes por dominio y ruta. Emite certificados con Let’s Encrypt o usa los tuyos y redirige HTTP a HTTPS.'],
      },
      {
        icon: Network,
        en: ['Private networks', 'Connect two resources with a dedicated network and internal DNS, or put related services on a shared workspace network.'],
        es: ['Redes privadas', 'Conecta dos recursos con una red dedicada y DNS interno o agrupa servicios relacionados en una red compartida del espacio de trabajo.'],
      },
      {
        icon: HardDrive,
        en: ['Persistent volumes', 'Keep files across container replacements. Mount a volume in a project even when the application runs as a non-root user.'],
        es: ['Volúmenes persistentes', 'Conserva los archivos al reemplazar contenedores. Monta un volumen incluso si la aplicación se ejecuta sin permisos de administrador.'],
      },
      {
        icon: DatabaseBackup,
        en: ['Backups and restores', 'Schedule service backups to S3-compatible storage or a local directory. Verify a restore in a new volume before replacing the original.'],
        es: ['Copias y restauración', 'Programa copias de servicios en almacenamiento compatible con S3 o en un directorio local. Verifica la restauración en un volumen nuevo antes de reemplazar el anterior.'],
      },
      {
        icon: Server,
        en: ['Linux execution agents', 'Run supported Dockerfile workloads and managed services on another Linux host. The main server still handles routing and TLS.'],
        es: ['Agentes de ejecución', 'Ejecuta servicios y proyectos Dockerfile compatibles en otro servidor Linux. El servidor principal sigue gestionando las rutas y TLS.'],
      },
      {
        icon: Moon,
        en: ['Sleep idle projects', 'Free up memory on a quiet development server. The next allowed request wakes the project and waits for health checks.'],
        es: ['Suspensión por inactividad', 'Libera memoria cuando nadie usa un proyecto. La siguiente solicitud permitida lo reactiva y espera a que pase los controles de estado.'],
      },
    ],
  },
  {
    en: 'Operations', es: 'Operaciones', icon: Activity,
    features: [
      {
        icon: Gauge,
        en: ['Traffic and resources', 'Compare HTTP status codes and latency with CPU, memory, and disk usage. Export metric history as CSV or JSON.'],
        es: ['Tráfico y recursos', 'Compara estados HTTP y latencia con el uso de CPU, memoria y disco. Exporta el historial de métricas en CSV o JSON.'],
      },
      {
        icon: Activity,
        en: ['Logs and OpenTelemetry', 'Follow live container logs, set retention by workspace, or send selected metrics and logs to an OTLP collector.'],
        es: ['Registros y OpenTelemetry', 'Consulta registros en vivo, define cuánto tiempo conservarlos por espacio o envía métricas y registros a un colector OTLP.'],
      },
      {
        icon: Bell,
        en: ['Uptime and status pages', 'Publish availability for selected projects. Send deployment and uptime notifications to Slack, Discord, or a webhook.'],
        es: ['Disponibilidad y estado', 'Publica el estado de los proyectos que elijas. Recibe avisos de despliegue y disponibilidad en Slack, Discord o un webhook.'],
      },
      {
        icon: Map,
        en: ['Workspace map', 'Trace connections between projects, apps, and services on the map. Jump to a resource from the command palette.'],
        es: ['Mapa del espacio', 'Explora las conexiones entre proyectos, aplicaciones y servicios en el mapa. Abre un recurso desde la paleta de comandos.'],
      },
      {
        icon: FolderOpen,
        en: ['Files and terminals', 'Browse volumes, edit text files, and download folders as archives. Open a terminal in a running container from the dashboard.'],
        es: ['Archivos y terminales', 'Explora volúmenes, edita archivos de texto y descarga carpetas comprimidas. Abre una terminal en un contenedor desde el panel.'],
      },
      {
        icon: ShieldCheck,
        en: ['Traffic policies', 'Monitor or block requests with workspace firewall and WAF rules. Show a custom maintenance page while an environment is offline.'],
        es: ['Políticas de tráfico', 'Supervisa o bloquea solicitudes con reglas de firewall y WAF. Muestra una página de mantenimiento personalizada mientras trabajas en un entorno.'],
      },
    ],
  },
  {
    en: 'Teams & automation', es: 'Equipo y automatización', icon: Workflow,
    features: [
      {
        icon: Users,
        en: ['Roles and audit history', 'Grant access to deploy, change settings, or read logs by project or workspace. Review who made each change.'],
        es: ['Roles y auditoría', 'Asigna permisos para desplegar, configurar o leer registros por proyecto o espacio. Revisa quién hizo cada cambio.'],
      },
      {
        icon: FileKey,
        en: ['Environment differences', 'Compare variables side by side and copy missing keys without overwriting production values. Share common settings through workspace groups.'],
        es: ['Diferencias entre entornos', 'Compara variables y copia claves ausentes sin sobrescribir los valores de producción. Comparte ajustes mediante grupos del espacio.'],
      },
      {
        icon: ListChecks,
        en: ['Preview access', 'Require a password or Startship login on routed previews. Set separate access policies for staging and production.'],
        es: ['Acceso a vistas previas', 'Pide una contraseña o una cuenta de Startship en las rutas de vista previa. Define políticas distintas para pruebas y producción.'],
      },
      {
        icon: FileCode,
        en: ['Portable blueprints', 'Export workspace configuration to startship.yaml. Preview changes on another host without exporting secrets or workload data.'],
        es: ['Configuración portátil', 'Exporta el espacio de trabajo a startship.yaml. Revisa cambios en otro servidor sin exportar secretos ni datos de las aplicaciones.'],
      },
      {
        icon: Terminal,
        en: ['CLI and API', 'Deploy from CI, wait for a result, and pull logs in a script. Scope automation to the workspaces it needs.'],
        es: ['CLI y API', 'Despliega desde integración continua, espera el resultado y consulta registros desde un script. Limita la automatización a los espacios necesarios.'],
      },
      {
        icon: Bot,
        en: ['Built-in MCP server', 'Connect an MCP client to inspect builds and manage deployments with the same permissions and audit history as the API.'],
        es: ['Servidor MCP integrado', 'Conecta un cliente MCP para consultar compilaciones y gestionar despliegues con los mismos permisos y registro de auditoría que la API.'],
      },
    ],
  },
];
