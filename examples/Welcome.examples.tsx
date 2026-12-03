import { defineExamples } from '@marspro/space-lab';
import { useLocale, useTheme, useMessages } from '@marspro/space-lab/react';

function Welcome({
  title,
  description,
  disabled,
  variant,
}: {
  title: string;
  description: string;
  disabled: boolean;
  variant: string;
}) {
  const locale = useLocale(),
    theme = useTheme();
  const { t, message } = useMessages('examples');
  const resolved = message('title');
  return (
    <article
      lang={resolved.resolvedLocale}
      dir="ltr"
      style={{
        maxWidth: 704,
        width: '100%',
        padding: 32,
        border: '1px solid var(--lab-line)',
        borderRadius: 16,
        color: 'var(--lab-ink)',
        fontFamily: 'system-ui',
      }}
    >
      <p
        style={{
          color: 'var(--lab-accent)',
          fontWeight: 600,
          fontSize: 14,
          margin: '16px 0 20px',
        }}
      >
        {t('eyebrow')}
      </p>
      <h2 style={{ margin: '0 0 20px', fontSize: 24, lineHeight: 1.4 }}>
        {title || t('title')}
      </h2>
      <p style={{ lineHeight: 1.8, fontSize: 15, margin: '0 0 16px' }}>
        {description || t('description')}
      </p>
      <button
        disabled={disabled}
        onClick={() => {
          const target = new URL(
            'index.html#' +
              new URLSearchParams({
                page: 'doc:docs--guide--installation',
                locale,
                theme,
              }).toString(),
            location.href,
          );
          (window.top ?? window).location.href = target.href;
        }}
        style={{
          padding: '10px 18px',
          borderRadius: 8,
          border: '1px solid var(--lab-accent)',
          background:
            variant === 'outlined' ? 'transparent' : 'var(--lab-accent)',
          color: variant === 'outlined' ? 'var(--lab-accent)' : 'var(--lab-bg)',
        }}
      >
        {t('button')}
      </button>
    </article>
  );
}
export default defineExamples({
  aliases: ['demo--welcome'],
  title: { ru: 'React/Приветствие', en: 'React/Welcome' },
  description: {
    ru: 'Измените свойства и посмотрите, как меняются компонент и код примера.',
    en: 'Change the props and see the component and example code update.',
  },
  component: Welcome,
  componentName: 'Welcome',
  args: { title: '', description: '', disabled: false, variant: 'filled' },
  controls: {
    title: {
      type: 'text',
      label: { ru: 'Заголовок', en: 'Title' },
      description: {
        ru: 'Пустое значение использует перевод.',
        en: 'Empty uses the locale default.',
      },
    },
    description: { type: 'text', label: { ru: 'Описание', en: 'Description' } },
    disabled: { type: 'boolean', label: { ru: 'Отключено', en: 'Disabled' } },
    variant: {
      type: 'select',
      label: { ru: 'Вариант', en: 'Variant' },
      options: ['filled', 'outlined'],
    },
  },
  examples: {
    Default: {
      name: { ru: 'Интерактивный пример', en: 'Interactive example' },
    },
    Disabled: {
      name: { ru: 'Отключённая кнопка', en: 'Disabled button' },
      args: { disabled: true },
    },
  },
});
