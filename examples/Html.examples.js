import { defineExamples, domRenderer, action } from '@marspro/space-lab';
import { within, userEvent, assert, waitFor } from '@marspro/space-lab/testing';
import './html-example.css';

const changed = action('html.changed');
const mount = async (container, args, asynchronous = false) => {
  if (asynchronous) await new Promise(resolve => setTimeout(resolve, 20));
  const card = document.createElement('div');
  card.className = 'html-example-card';
  card.innerHTML = '<button type="button"></button>';
  const button = card.querySelector('button');
  let clicks = 0;
  const update = () => { button.textContent = `${args.label}: ${args.count} / ${clicks}`; };
  const click = () => { clicks++; update(); args.onChange?.(clicks); };
  button.addEventListener('click', click);
  update(); container.append(card);
  return () => { button.removeEventListener('click', click); card.remove(); };
};
const play = async ({ canvasElement, step }) => {
  const canvas = within(canvasElement);
  await step('Нажать HTML-кнопку', async () => {
    await userEvent.click(canvas.getByRole('button'));
    await waitFor(() => assert(canvas.getByRole('button').textContent.endsWith('/ 1'), 'HTML не обновился'));
    assert(changed.calls.at(-1)?.[0] === 1, 'Событие не записано');
  });
};

export default defineExamples({
  aliases: ['demo--html'],
  title: { ru: 'HTML и JavaScript/Кнопка', en: 'HTML and JavaScript/Button' },
  description: { ru: 'Обычные HTML, CSS и JavaScript без React-компонента.', en: 'Plain HTML, CSS and JavaScript without a React component.' },
  args: { label: 'HTML', count: 1, onChange: changed },
  controls: { label: { type: 'text' }, count: { type: 'number' } },
  renderer: domRenderer((container, args) => mount(container, args)),
  source: args => `<button type="button" class="html-example-button">${String(args.label).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}: ${Number(args.count)}</button>`,
  examples: {
    Default: { name: { ru: 'HTML-кнопка', en: 'HTML button' }, play },
    AsyncHTML: { name: { ru: 'Асинхронный HTML', en: 'Asynchronous HTML' }, renderer: domRenderer((container, args) => mount(container, args, true)), play },
  },
});
