/** Only explicitly marked prose is substituted; code and ordinary {{params}} stay intact. */
export function renderSnippet(
  template: string,
  messages: Record<string, string>,
) {
  const marker = /\{\{snippet:([^{}]*)\}\}/g;
  if (template.replace(marker, '').includes('{{snippet:'))
    throw new Error('Unclosed snippet message marker');
  return template.replace(marker, (_match: string, expression: string) => {
    const parts = /^([a-zA-Z][\w.-]*)\|(json|comment|text|html)$/.exec(
      expression,
    );
    if (!parts)
      throw new Error(`Invalid snippet message marker: ${expression}`);
    const [, key, format] = parts;
    if (!Object.hasOwn(messages, key) || !messages[key].trim())
      throw new Error(`Missing snippet message: ${key}`);
    const value = messages[key];
    if (format === 'json') return JSON.stringify(value);
    if (format === 'comment') {
      if (/[\r\n\u2028\u2029]|\*\/|-->/.test(value))
        throw new Error(`Snippet comment must stay on one line: ${key}`);
      return value;
    }
    if (format === 'html')
      return value.replace(/[&<>"']/g, (character) => {
        const entities: Record<string, string> = {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        };
        return entities[character];
      });
    return value;
  });
}

/** Snippet prose has its own English default, independent of the document source locale. */
export function mergeSnippetMessages(source: unknown, translation: unknown) {
  function catalog(value: unknown): Record<string, string> {
    if (!value || typeof value !== 'object' || Array.isArray(value))
      throw new Error('Invalid snippet message catalog');
    const entries = Object.entries(value);
    const result: Record<string, string> = {};
    for (const [key, text] of entries) {
      if (
        !/^[a-zA-Z][\w.-]*$/.test(key) ||
        ['constructor', 'prototype'].includes(key) ||
        typeof text !== 'string'
      )
        throw new Error(`Invalid snippet message: ${key}`);
      result[key] = text;
    }
    return result;
  }
  const defaults = catalog(source);
  const selected = catalog(translation);
  for (const [key, text] of Object.entries(defaults))
    if (!text.trim()) throw new Error(`Empty default snippet message: ${key}`);
  for (const key of Object.keys(selected))
    if (!Object.hasOwn(defaults, key))
      throw new Error(`Unknown snippet message: ${key}`);
  return Object.fromEntries(
    Object.entries(defaults).map(([key, text]) => [
      key,
      Object.hasOwn(selected, key) && selected[key].trim()
        ? selected[key]
        : text,
    ]),
  );
}
