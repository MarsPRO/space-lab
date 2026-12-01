import { createElement } from 'react';
import {
  defineConfig,
  defineExamples,
  resolveLocale,
  action,
  spy,
  type SpaceLabConfig,
  type Control,
  type ExampleContext,
  type Preview,
} from '@marspro/space-lab';
import { createSite } from '@marspro/space-lab/config';
import { domRenderer } from '@marspro/space-lab/renderers';
import {
  assert,
  ScenarioRunner,
  within,
  userEvent,
  waitFor,
} from '@marspro/space-lab/testing';
import {
  Canvas,
  Localized,
  LocaleProvider,
  Source,
  Note,
  Columns,
  Title,
  Description,
  PropsTable,
  ArgsTable,
  Examples,
  useArgs,
  useGlobals,
  useLoaded,
  useExampleContext,
  useLocale,
  useTheme,
} from '@marspro/space-lab/react';

export const config: SpaceLabConfig = defineConfig({
  name: 'Compatibility',
  version: 'fixture',
  content: ['docs/**/*.{md,mdx,jsx}'],
  defaultLocale: 'en',
  defaultTheme: 'dark',
  base: '/nested/',
  documentSearchText: (file) =>
    file.includes('Guide') ? 'extra text' : undefined,
  globals: { density: 'normal' },
  grid: { step: 8 },
  labels: { guide: { ru: 'Руководство', en: 'Guide' } },
});
const control: Control = { type: 'select', options: ['a'], mapping: { a: 1 } };
export const example = defineExamples({
  title: { ru: 'Кнопка', en: 'Button' },
  args: { label: 'Save', count: 1 },
  controls: { label: { type: 'text' }, count: { type: 'number' } },
  render: (args, context) =>
    createElement('button', null, args.label, context.theme),
  loaders: [({ args, locale }) => ({ count: args.count, locale })],
  examples: {
    Default: {
      args: { count: 2 },
      play: async ({ canvasElement, step }) => {
        await step('button', async () => {
          await waitFor(() =>
            assert(within(canvasElement).getByRole('button')),
          );
        });
      },
    },
  },
});
export const preview: Preview = {
  decorators: [(node) => node],
  loaders: [() => ({ ready: true })],
};
export function Hooks() {
  const [args, update, reset] = useArgs<{ count: number }>();
  const [globals, updateGlobals] = useGlobals<{ density: string }>();
  update({ count: args.count + 1 });
  reset();
  updateGlobals({ density: globals.density });
  const loaded = useLoaded<{ ready: boolean }>();
  const context: ExampleContext = useExampleContext();
  return createElement(
    'span',
    null,
    loaded.ready,
    context.loaded.ready,
    useLocale(),
    useTheme(),
  );
}
void [
  control,
  createSite,
  domRenderer,
  assert,
  ScenarioRunner,
  waitFor,
  userEvent,
  action,
  spy,
  Canvas,
  Localized,
  LocaleProvider,
  Source,
  Note,
  Columns,
  Title,
  Description,
  PropsTable,
  ArgsTable,
  Examples,
  resolveLocale('en'),
];
