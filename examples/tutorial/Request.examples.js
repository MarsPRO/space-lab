import { defineExamples, domRenderer, action } from '@marspro/space-lab';

export default defineExamples({
  aliases: ['demo--tutorial--request'],
  title: { ru: 'HTML и JavaScript/Форма заявки', en: 'HTML and JavaScript/Request form' },
  args: { subject: '', message: '', onSubmit: action('request.create') },
  controls: {
    subject: { type: 'text', label: 'Тема' },
    message: { type: 'text', label: 'Описание' },
  },
  renderer: domRenderer((container, args) => {
    const form = document.createElement('form');
    form.style.cssText = 'width:100%;max-width:420px;padding:24px;border:1px solid #94a3b8;border-radius:10px;font:inherit';
    form.innerHTML = `
      <h2 style="margin:0 0 20px;font-size:20px">Новая заявка</h2>
      <label style="display:grid;gap:6px;margin-bottom:16px">Тема
        <input name="subject" required placeholder="Что случилось?">
      </label>
      <label style="display:grid;gap:6px;margin-bottom:16px">Описание
        <textarea name="message" required rows="3" placeholder="Опишите проблему"></textarea>
      </label>
      <button type="submit" disabled>Создать заявку</button>
      <p role="status" style="margin:16px 0 0"></p>`;
    const subject = form.elements.namedItem('subject');
    const message = form.elements.namedItem('message');
    const button = form.querySelector('button');
    const status = form.querySelector('[role="status"]');
    subject.value = args.subject;
    message.value = args.message;
    const change = () => {
      status.textContent = '';
      button.disabled = !subject.value.trim() || !message.value.trim();
    };
    const submit = event => {
      event.preventDefault();
      if (!subject.value.trim() || !message.value.trim()) return;
      args.onSubmit({ subject: subject.value.trim(), message: message.value.trim() });
      status.textContent = 'Заявка принята. Это локальная демонстрация.';
      button.disabled = true;
    };
    form.addEventListener('input', change);
    form.addEventListener('submit', submit);
    change();
    container.append(form);
    return () => {
      form.removeEventListener('input', change);
      form.removeEventListener('submit', submit);
      form.remove();
    };
  }),
  examples: {
    Incomplete: { name: 'Пустая форма' },
    Ready: {
      name: 'Можно отправить',
      args: { subject: 'Не могу войти', message: 'После смены пароля не открывается кабинет.' },
    },
  },
});
