import { copy, type Language } from './content';

export const routes = {
  home: { en: '/', es: '/es/' },
  catalog: { en: '/catalog/', es: '/es/catalogo/' },
  sponsor: { en: '/sponsor/', es: '/es/patrocinar/' },
  install: { en: '/install/', es: '/es/instalar/' },
} as const;

export type View = keyof typeof routes;
export const views = Object.keys(routes) as View[];
export const languages: Language[] = ['en', 'es'];

export const meta = {
  en: {
    home: { name: 'Startship', title: copy.en.title, description: copy.en.description },
    catalog: {
      name: 'App catalog',
      title: 'Self-hosted apps and Docker services | Startship catalog',
      description: 'Explore the built-in Startship catalog. Find self-hosted apps, databases, caches, queues and monitoring tools to run on your Docker host.',
    },
    sponsor: {
      name: 'Sponsor us',
      title: 'Sponsor Startship on GitHub',
      description: 'Support the maintainer of Startship through GitHub Sponsors or help improve the open-source deployment platform with feedback and contributions.',
    },
    install: {
      name: 'Install',
      title: 'Install Startship on Linux with systemd or Docker Compose',
      description: 'Choose an installation method for your server. Check Docker requirements, review the open-source installer and customize your Startship setup commands.',
    },
  },
  es: {
    home: { name: 'Startship', title: copy.es.title, description: copy.es.description },
    catalog: {
      name: 'Catálogo',
      title: 'Catálogo de aplicaciones y servicios Docker | Startship',
      description: 'Explora el catálogo de Startship. Encuentra aplicaciones, bases de datos, cachés, colas y herramientas de monitorización para tu servidor Docker.',
    },
    sponsor: {
      name: 'Patrocinar',
      title: 'Patrocina Startship en GitHub',
      description: 'Apoya el desarrollo de Startship a través de GitHub Sponsors o contribuye a esta plataforma de código abierto con sugerencias y mejoras.',
    },
    install: {
      name: 'Instalar',
      title: 'Instalar Startship en Linux con systemd o Docker Compose',
      description: 'Elige el método de instalación para tu servidor. Consulta los requisitos de Docker, revisa el script y personaliza los comandos para instalar Startship.',
    },
  },
} as const;
