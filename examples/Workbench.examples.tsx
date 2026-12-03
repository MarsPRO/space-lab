import { defineExamples, action } from '@marspro/space-lab';
import { useArgs, useGlobals, useLoaded, useMessages } from '@marspro/space-lab/react';
import { assert, within, userEvent, waitFor } from '@marspro/space-lab/testing';

interface CounterProps {
  /** Подпись счётчика. */
  label: string;
  /** Текущее значение. @default 0 */
  count: number;
  /** Вариант оформления. */
  tone: 'primary' | 'quiet';
  /** Разрешить изменение значения. */
  enabled: boolean;
  /** Событие изменения значения. */
  onChange?: (value: number) => void;
  ratio?: number;
  alignment?: 'left' | 'center' | 'right';
  tags?: string[];
  channels?: string[];
  date?: string;
  settings?: { note: string };
  image?: string;
}
function Counter({
  label,
  count,
  tone,
  enabled,
  onChange,
  ratio = 50,
  alignment = 'left',
  tags = [],
  channels = [],
  date = '',
  settings,
  image,
}: CounterProps) {
  const [, updateArgs] = useArgs(),
    [globals] = useGlobals(),
    loaded = useLoaded(),
    { t } = useMessages('examples');
  const increase = t('increase');
  return (
    <div
      className="counter-demo"
      style={{
        padding: globals.density === 'compact' ? 12 : 28,
        border: globals.extra === false ? 'none' : '1px solid var(--lab-line)',
        borderRadius: 10,
        textAlign: alignment,
        width: '100%',
        maxWidth: 560,
      }}
    >
      <h2 style={{ margin: '0 0 14px' }}>{label}</h2>
      <p>
        <output aria-label={t('counterValue')}>{count}</output>
      </p>
      <button
        disabled={!enabled}
        style={{
          background:
            tone === 'primary' ? 'var(--lab-accent)' : 'var(--lab-code)',
          color: tone === 'primary' ? 'var(--lab-bg)' : 'var(--lab-ink)',
        }}
        onClick={() => {
          updateArgs({ count: count + 1 });
          onChange?.(count + 1);
        }}
      >
        {increase}
      </button>
      <p>
        {ratio}% · {date} · {tags.join(', ')} · {channels.join(', ')}
      </p>
      {settings && <small>{settings.note}</small>}
      {loaded.message && <p data-loaded-message>{String(loaded.message)}</p>}
      {image && (
        <img
          src={image}
          alt={label}
          style={{ display: 'block', maxWidth: 100, maxHeight: 100 }}
        />
      )}
    </div>
  );
}
const changed = action<[number]>('count.changed');
function Badge({
  text,
  size = 12,
}: {
  /** Текст метки. */ text: string;
  /** Размер текста. */ size?: number;
}) {
  return <span style={{ fontSize: size }}>{text}</span>;
}
export default defineExamples({
  aliases: ['demo--workbench'],
  title: { ru: 'Возможности площадки/Свойства, события и данные', en: 'Playground features/Props, events and data' },
  description: {
    ru: 'События, автоматический API, свойства в URL, загрузчики, сценарии и расширения.',
    en: 'Events, automatic API, URL args, loaders, scenarios and extensions.',
  },
  component: Counter,
  subcomponents: { Badge },
  componentName: 'Counter',
  args: {
    label: 'Counter',
    count: 0,
    tone: 'primary',
    enabled: true,
    onChange: changed,
    ratio: 40,
    alignment: 'left',
    tags: [],
    channels: [],
    date: '2026-11-14',
    settings: { note: 'JSON' },
    image: '',
  },
  controls: {
    ratio: { type: 'range', min: 0, max: 100, step: 5 },
    alignment: { type: 'radio', options: ['left', 'center', 'right'] },
    tags: { type: 'check', options: ['alpha', 'beta', 'gamma'] },
    channels: { type: 'multi-select', options: ['web', 'mobile', 'desktop'] },
    date: { type: 'date' },
    settings: { type: 'json', if: { global: 'extra', truthy: true } },
    image: { type: 'file', accept: 'image/*' },
  },
  examples: {
    Interactive: {
      name: { ru: 'Интерактивный счётчик', en: 'Interactive counter' },
      play: async (context) => {
        const { canvasElement, args } = context;
        const canvas = within(canvasElement),
          user = userEvent.setup({ document: canvasElement.ownerDocument });
        await context.step('increase', async () => {
          await user.click(canvas.getByRole('button'));
          await waitFor(() => {
            assert(
              canvas.getByRole('status').textContent ===
                String(Number(args.count) + 1),
              'Counter did not update',
            );
          });
        });
        await context.step('event', () => {
          assert(
            changed.calls.at(-1)?.[0] === Number(args.count) + 1,
            'Event was not captured',
          );
        });
      },
    },
    Loaded: {
      name: { ru: 'Загрузка данных', en: 'Loaded data' },
      loaders: [
        async ({ signal }) => {
          await new Promise<void>((resolve, reject) => {
            const timer = setTimeout(resolve, 25);
            signal.addEventListener(
              'abort',
              () => {
                clearTimeout(timer);
                reject(new DOMException('Aborted', 'AbortError'));
              },
              { once: true },
            );
          });
          return { message: 'Loaded data' };
        },
      ],
    },
  },
});
