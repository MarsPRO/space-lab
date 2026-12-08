import { Image, useLocale } from '@marspro/space-lab/react';
import { FileTree } from './file-tree.js';
import { Text } from './structure.js';
import blocksRu from '../assets/images/blocks-ru.png';
import blocksEn from '../assets/images/blocks-en.png';
import phpRu from '../assets/images/php-ru.png';
import phpEn from '../assets/images/php-en.png';
import localizationRu from '../assets/images/localization-ru.png';
import localizationEn from '../assets/images/localization-en.png';

type Chapter = 'blocks' | 'php' | 'localization';

export function ChapterFiles({ kind }: { kind: Chapter | 'shared' }) {
  const entries = kind === 'blocks' ? [
    { name: 'docs/', children: [
      { name: 'Introduction.mdx' },
      { name: 'Usage.mdx' },
      { name: 'Layout.mdx', description: <Text k="tree.page" /> },
      { name: 'examples/', children: [{ name: 'greeting.js', description: <Text k="tree.code" /> }] },
      { name: 'images/', children: [{ name: 'overview.png', description: <Text k="tree.image" /> }] },
    ] },
  ] : kind === 'php' ? [
    { name: 'php-project/', children: [
      { name: 'composer.json', description: <Text k="tree.app" /> },
      { name: 'package.json' },
      { name: 'space-lab.config.mjs' },
      { name: 'manual/', children: [
        { name: 'Requests.mdx', description: <Text k="tree.page" /> },
        { name: 'examples/', children: [{ name: 'create-request.php', description: <Text k="tree.code" /> }] },
      ] },
    ] },
  ] : kind === 'shared' ? [
    { name: 'docs/', children: [
      { name: 'components/', children: [{ name: 'Overview.jsx' }] },
      { name: 'pages/', children: [{ name: 'Introduction.mdx' }] },
      { name: 'locales/', children: [
        { name: 'ru/', children: [{ name: 'Introduction.json' }] },
        { name: 'en/', children: [{ name: 'Introduction.json' }] },
      ] },
    ] },
  ] : [
    { name: 'docs/', children: [
      { name: 'ru/', children: [
        { name: 'Introduction.mdx', description: <Text k="tree.source" /> },
        { name: 'Usage.mdx' },
        { name: 'Layout.mdx' },
      ] },
      { name: 'en/', children: [{ name: 'Introduction.mdx', description: <Text k="tree.translation" /> }] },
      { name: 'images/', children: [{ name: 'overview.png' }] },
      { name: 'examples/', children: [{ name: 'greeting.js' }] },
    ] },
  ];
  return <FileTree entries={entries} label={<Text k={kind === 'shared' ? 'shared.tree' : 'tree.heading'} />} />;
}

export function ChapterResult({ kind }: { kind: Chapter }) {
  const locale = useLocale();
  const images = {
    blocks: { ru: blocksRu, en: blocksEn },
    php: { ru: phpRu, en: phpEn },
    localization: { ru: localizationRu, en: localizationEn },
  };
  const descriptions = {
    blocks: { ru: 'Страница оформления: список, таблица и выделенное пояснение.', en: 'The layout page with a list, table and highlighted note.' },
    php: { ru: 'Описание метода создания заявки с параметрами, запросом и ответом.', en: 'The create-request endpoint with parameters, request and response.' },
    localization: { ru: 'Русская версия обзора проекта с выбором языка.', en: 'The English overview with the language selector.' },
  };
  return <Image src={images[kind][locale === 'ru' ? 'ru' : 'en']} alt={descriptions[kind]} width={1200} height={850} />;
}
