import type { Preview } from '@marspro/space-lab';
export default {
  panels: [
    {
      id: 'state',
      title: { ru: 'Состояние', en: 'State' },
      render: (context) => (
        <pre>
          {JSON.stringify(
            {
              args: context.args,
              globals: context.globals,
              loaded: context.loaded,
            },
            (_key: string, value: unknown) =>
              typeof value === 'function' ? '[callback]' : value,
            2,
          )}
        </pre>
      ),
    },
  ],
  tools: [
    {
      id: 'extra',
      title: { ru: 'Дополнительно', en: 'Extras' },
      global: 'extra',
    },
  ],
} satisfies Preview;
