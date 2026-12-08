import { Image, useLocale } from '@marspro/space-lab/react';
import overviewRu from '../assets/images/first-documentation-ru.png';
import overviewEn from '../assets/images/first-documentation-en.png';
import { FileTree } from './file-tree.js';
import { Text } from './structure.js';

export function TutorialFiles({
  stage = 'source',
}: {
  stage?: 'source' | 'build' | 'images' | 'navigation';
}) {
  return (
    <FileTree
      label={<Text k="tree.heading" />}
      entries={[
        {
          name: 'my-project/',
          children: [
            { name: 'package.json', description: <Text k="tree.package" /> },
            { name: 'space-lab.config.mjs', description: <Text k="tree.config" /> },
            {
              name: 'docs/',
              children: [
                { name: 'Introduction.mdx', description: <Text k="tree.page" /> },
                ...(stage === 'navigation' ? [{ name: 'Usage.mdx' }] : []),
                ...(stage === 'images'
                  ? [{ name: 'images/', children: [{ name: 'overview.png' }] }]
                  : []),
              ],
            },
            ...(stage === 'build'
              ? [{ name: 'space-lab-docs/', description: <Text k="tree.output" />, children: [] }]
              : []),
          ],
        },
      ]}
    />
  );
}

export function FirstDocumentationImage() {
  const locale = useLocale();
  return (
    <Image
      src={locale === 'ru' ? overviewRu : overviewEn}
      alt={{ ru: 'Страница «Обзор» в браузере: меню «Документация» и текст «Мой проект».', en: 'The overview page in the browser: the Documentation menu and My project text.' }}
      caption={{ ru: 'Результат первого запуска: страница обзора и меню документации.', en: 'The first launch: the overview page and documentation menu.' }}
      width={1200}
      height={420}
    />
  );
}
