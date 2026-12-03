import { useEffect, useState } from 'react';
import { defineExamples, action } from '@marspro/space-lab';

interface Values { subject: string; message: string }
type Props = Values & { onSubmit: (values: Values) => void };

function RequestForm({ subject, message, onSubmit }: Props) {
  const [values, setValues] = useState({ subject, message });
  const [status, setStatus] = useState('');
  useEffect(() => { setValues({ subject, message }); setStatus(''); }, [subject, message]);
  const change = (key: keyof Values, value: string) => {
    setValues(previous => ({ ...previous, [key]: value }));
    setStatus('');
  };
  const valid = !!values.subject.trim() && !!values.message.trim();
  return <form
    style={{ width: '100%', maxWidth: 420, padding: 24, border: '1px solid #94a3b8', borderRadius: 10 }}
    onSubmit={event => {
      event.preventDefault();
      if (!valid) return;
      onSubmit({ subject: values.subject.trim(), message: values.message.trim() });
      setStatus('Заявка принята. Это локальная демонстрация.');
    }}
  >
    <h2 style={{ margin: '0 0 20px', fontSize: 20 }}>Новая заявка</h2>
    <label style={{ display: 'grid', gap: 6, marginBottom: 16 }}>Тема
      <input required placeholder="Что случилось?" value={values.subject}
        onChange={event => { change('subject', event.target.value); }}/>
    </label>
    <label style={{ display: 'grid', gap: 6, marginBottom: 16 }}>Описание
      <textarea required rows={3} placeholder="Опишите проблему" value={values.message}
        onChange={event => { change('message', event.target.value); }}/>
    </label>
    <button type="submit" disabled={!valid || !!status}>Создать заявку</button>
    <p role="status" style={{ margin: '16px 0 0' }}>{status}</p>
  </form>;
}

export default defineExamples({
  aliases: ['demo--tutorial--requestreact'],
  title: { ru: 'React/Форма заявки', en: 'React/Request form' },
  component: RequestForm,
  componentName: 'RequestForm',
  args: { subject: '', message: '', onSubmit: action<[Values]>('request.create') },
  examples: {
    Incomplete: { name: 'Пустая форма' },
    Ready: {
      name: 'Можно отправить',
      args: { subject: 'Не могу войти', message: 'После смены пароля не открывается кабинет.' },
    },
  },
});
