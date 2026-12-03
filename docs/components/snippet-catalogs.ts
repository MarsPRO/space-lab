import { mergeSnippetMessages } from './snippet-template.js';

const catalogs: Partial<Record<string, () => Promise<unknown>>> =
  import.meta.glob<unknown>('../locales/*/snippets/messages.json', {
    import: 'default',
  });
const cache = new Map<string, Promise<Record<string, string>>>();

export function loadSnippetMessages(locale: string) {
  const cached = cache.get(locale);
  if (cached) return cached;
  const load = async () => {
    const english = catalogs['../locales/en/snippets/messages.json'];
    if (!english) throw new Error('Missing English snippet catalog');
    const selected = catalogs[`../locales/${locale}/snippets/messages.json`];
    const [defaults, translation] = await Promise.all([
      english(),
      locale !== 'en' && selected ? selected() : Promise.resolve({}),
    ]);
    return mergeSnippetMessages(defaults, translation);
  };
  const pending = load().catch((error: unknown) => {
    cache.delete(locale);
    throw error;
  });
  cache.set(locale, pending);
  return pending;
}
