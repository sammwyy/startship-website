import { guides } from './content';

export const downloadInstaller = 'curl -fsSL https://raw.githubusercontent.com/sammwyy/startship/main/install.sh -o install.sh';
export const installNative = 'sudo sh install.sh --dashboard-listen 127.0.0.1:9000';
export const setupCommands = {
  en: `${downloadInstaller}\n# Review install.sh before running it as root.\n${installNative}`,
  es: `${downloadInstaller}\n# Revisa install.sh antes de ejecutarlo como root.\n${installNative}`,
} as const;
export const mcpConfig = {
  mcpServers: {
    startship: {
      type: 'http',
      url: 'https://startship.example.com/api/mcp',
      headers: { Authorization: 'Bearer YOUR_STARTSHIP_TOKEN' },
    },
  },
};
export const mcpJSON = JSON.stringify(mcpConfig, null, 2);

export const onboarding = {
  en: {
    eyebrow: 'Get started',
    title: 'Make your server a place to ship.',
    intro: 'A Linux host, your code, and a first deployment. Start here, then keep the full documentation close.',
    requirements: 'Use a Linux amd64 or arm64 server with systemd, Docker Engine with Buildx, Git, and curl. Keep ports 80 and 443 available for application traffic.',
    commandLabel: 'Install on your Linux server',
    installLink: 'Choose systemd or Docker Compose',
    docsLink: 'Read the full documentation',
    steps: [
      { title: 'Install the control plane.', text: 'Review the installer, then run it on a host you control. It installs startshipd and the startship CLI, and provisions private PostgreSQL for platform state.', href: guides.install },
      { title: 'Sign in privately.', text: 'Find the temporary administrator credentials with sudo journalctl -u startshipd. Open http://localhost:9000 on the server or through a private tunnel, sign in, and change the password.', href: `${guides.install}#sign-in-and-secure-access` },
      { title: 'Deploy your first project.', text: 'Create a workspace and project, connect a Git repository or upload a ZIP, and review its build settings. Deploy, check the release output, then connect your domain and HTTPS certificate.', href: guides.firstDeployment },
    ],
    mcpTitle: 'Your tools can work here, too.',
    mcpIntro: 'Connect an MCP client to your own Startship instance over Streamable HTTP. The endpoint belongs to your server, not this website.',
    mcpToken: 'In Account settings → Tokens, create a token with MCP enabled. Limit it to the workspaces and access level you need; save the secret when it is shown.',
    mcpReplace: 'Replace the example URL with your reachable Startship dashboard URL and YOUR_STARTSHIP_TOKEN with your token. The configuration format depends on your MCP client.',
    mcpTools: 'Start with whoami, list_workspaces, or list_projects. Tools follow your token’s permissions and actions appear in activity logs; deploy_project can change a running project.',
    mcpLink: 'Read the MCP and token guide',
    mcpConfigLabel: 'Example MCP client configuration',
  },
  es: {
    eyebrow: 'Primeros pasos',
    title: 'Prepara tu servidor para publicar.',
    intro: 'Un servidor Linux, tu código y un primer despliegue. Empieza aquí y sigue con las guías completas cuando lo necesites.',
    requirements: 'Usa un servidor Linux amd64 o arm64 con systemd, Docker Engine con Buildx, Git y curl. Deja libres los puertos 80 y 443 para el tráfico de las aplicaciones.',
    commandLabel: 'Instalar en tu servidor Linux',
    installLink: 'Elige systemd o Docker Compose',
    docsLink: 'Lee la documentación completa',
    steps: [
      { title: 'Instala el plano de control.', text: 'Revisa el instalador y ejecútalo en un servidor que controles. Instala startshipd y la CLI startship, y aprovisiona PostgreSQL privado para el estado de la plataforma.', href: guides.install },
      { title: 'Accede de forma privada.', text: 'Consulta las credenciales temporales con sudo journalctl -u startshipd. Abre http://localhost:9000 desde el servidor o un túnel privado, inicia sesión y cambia la contraseña.', href: `${guides.install}#sign-in-and-secure-access` },
      { title: 'Despliega tu primer proyecto.', text: 'Crea un espacio de trabajo y un proyecto, conecta un repositorio Git o sube un ZIP y revisa la compilación. Despliega, consulta el resultado y conecta tu dominio y certificado HTTPS.', href: guides.firstDeployment },
    ],
    mcpTitle: 'Tus herramientas también pueden trabajar aquí.',
    mcpIntro: 'Conecta un cliente MCP a tu propia instancia de Startship mediante Streamable HTTP. El endpoint pertenece a tu servidor, no a esta web.',
    mcpToken: 'En Ajustes de cuenta → Tokens, crea un token con MCP habilitado. Limita los espacios de trabajo y el nivel de acceso a lo necesario; guarda el secreto cuando se muestre.',
    mcpReplace: 'Sustituye la URL de ejemplo por la dirección accesible de tu panel de Startship y YOUR_STARTSHIP_TOKEN por tu token. El formato de configuración depende del cliente MCP.',
    mcpTools: 'Empieza con whoami, list_workspaces o list_projects. Las herramientas respetan los permisos del token y sus acciones quedan registradas; deploy_project puede modificar un proyecto en ejecución.',
    mcpLink: 'Lee la guía de MCP y tokens',
    mcpConfigLabel: 'Ejemplo de configuración de un cliente MCP',
  },
} as const;
