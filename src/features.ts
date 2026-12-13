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
        en: ['GitHub App and branch previews', 'Connect a GitHub App to pick public or private repositories and receive signed events. Filter pushes by branch or path and clean up previews when pull requests close.'],
        es: ['GitHub App y vistas por rama', 'Conecta una GitHub App para elegir repositorios públicos o privados y recibir eventos firmados. Filtra cambios por rama o ruta y elimina las vistas previas al cerrar una pull request.'],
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
        icon: Route,
        en: ['Edge routing rules', 'Set path redirects, rewrites, and response headers per environment. Check the effect of saved rules before relying on them in production.'],
        es: ['Reglas de enrutamiento', 'Configura redirecciones, reescrituras y cabeceras de respuesta por entorno. Comprueba el efecto de las reglas guardadas antes de usarlas en producción.'],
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
        en: ['Structured logs and OpenTelemetry', 'Follow live container logs, filter by severity, and inspect JSON fields. Set retention or export selected logs and metrics to an OTLP collector.'],
        es: ['Registros estructurados y OpenTelemetry', 'Sigue los registros en vivo, filtra por gravedad e inspecciona los campos JSON. Configura la retención o exporta registros y métricas a un colector OTLP.'],
      },
      {
        icon: Gauge,
        en: ['Resource limits and OOM alerts · Prototype', 'Set CPU, memory, and process limits per environment. See out-of-memory kills from local Docker containers and subscribe to alerts.'],
        es: ['Límites y avisos por falta de memoria · Prototipo', 'Limita la CPU, la memoria y los procesos por entorno. Consulta qué contenedores Docker locales se detuvieron por falta de memoria y activa avisos.'],
      },
      {
        icon: Server,
        en: ['Operational recovery', 'If Docker is unavailable at startup, Startship retries reconciliation rather than treating the connection failure as a failed deployment.'],
        es: ['Recuperación operativa', 'Si Docker no está disponible al arrancar, Startship vuelve a comprobar el estado en lugar de marcar el despliegue como fallido por un error de conexión.'],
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
        en: ['Roles and audit history', 'Assign built-in or custom roles at workspace or project scope. Review activity in the audit log.'],
        es: ['Roles y auditoría', 'Asigna roles integrados o personalizados por espacio de trabajo o proyecto. Revisa la actividad en el registro de auditoría.'],
      },
      {
        icon: FileKey,
        en: ['Env Groups and environment diff', 'Share build and runtime variables through workspace Env Groups. Compare environments and copy missing keys without overwriting existing values.'],
        es: ['Env Groups y comparación de entornos', 'Comparte variables de compilación y de ejecución con Env Groups. Compara entornos y copia las claves que faltan sin sobrescribir valores existentes.'],
      },
      {
        icon: ListChecks,
        en: ['Preview access', 'Require a password or Startship login on routed previews. Set separate access policies for staging and production.'],
        es: ['Acceso a vistas previas', 'Pide una contraseña o una cuenta de Startship en las rutas de vista previa. Define políticas distintas para pruebas y producción.'],
      },
      {
        icon: FileCode,
        en: ['Blueprints and continuous GitOps', 'Keep workspace configuration in startship.yaml. Detect drift or opt in to applying changes from Git without pruning resources or deploying workloads.'],
        es: ['Blueprints y GitOps continuo', 'Guarda la configuración del espacio en startship.yaml. Detecta divergencias o aplica cambios desde Git sin eliminar recursos ni desplegar aplicaciones.'],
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
