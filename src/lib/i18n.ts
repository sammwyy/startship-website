import en from './locales/en.json';

export type Messages = typeof en;
export const locales = {
  en: { path: '/', label: 'EN', name: 'English', load: async (): Promise<Messages> => en },
  es: { path: '/es/', label: 'ES', name: 'Español', load: async () => (await import('./locales/es.json')).default }
} as const;
export type Locale = keyof typeof locales;
export const localeCodes = Object.keys(locales) as Locale[];
export const localeFromPath = (path: string) =>
  localeCodes.find((code) => locales[code].path === path) ?? 'en';

export function supportedLocale(language?: string | null) {
  const primary = language?.split('-')[0].toLowerCase();
  return localeCodes.find((code) => code === primary);
}
