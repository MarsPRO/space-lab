import manifest from './package.json' with { type: 'json' };
import { defineConfig } from '@marspro/space-lab';

export default defineConfig({
  name: 'Space Lab',
  version: manifest.version,
  defaultLocale: 'ru',
  preview: 'examples/preview.tsx',
  globals: { extra: true },
  globalTypes: {
    density: {
      type: 'select',
      label: { ru: 'Плотность', en: 'Density' },
      options: ['normal', 'compact'],
      defaultValue: 'normal',
    },
  },
  home: 'doc:docs--guide--introduction',
  sectionOrder: [
    'Начало работы',
    'Get started',
    'Создание документации',
    'Writing documentation',
    'React',
    'HTML и JavaScript',
    'HTML and JavaScript',
    'Возможности площадки',
    'Playground features',
  ],
  i18n: {
    sourceLocale: 'ru',
    fallbackLocale: 'ru',
    locales: {
      ru: { name: 'Русский', dir: 'ltr', status: 'complete', fallback: [] },
      en: { name: 'English', dir: 'ltr', status: 'complete', fallback: ['ru'] },
    },
    sharedDocuments: {
      root: 'docs/pages',
      catalogs: { ru: 'docs/locales/ru/pages', en: 'docs/locales/en/pages' },
    },
    catalogs: {
      docs: {
        ru: 'docs/locales/ru/ui.json',
        en: 'docs/locales/en/ui.json',
      },
      examples: {
        ru: 'examples/locales/ru/examples.json',
        en: 'examples/locales/en/examples.json',
      },
    },
    schemas: {
      docs: Object.fromEntries(
        [
          'onThisPage',
          'continue',
          'previous',
          'next',
          'copy',
          'copied',
          'copyFailed',
        ].map((key) => [key, {}]),
      ),
      examples: Object.fromEntries(
        [
          'welcome',
          'example',
          'pageDescription',
          'title',
          'description',
          'button',
          'eyebrow',
          'increase',
          'counterValue',
        ].map((key) => [key, {}]),
      ),
    },
  },
  content: ['examples/**/*.examples.@(tsx|js)'],
});
