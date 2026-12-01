import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Canvas, SiteProvider } from '../dist/react.js';

test('URL control mapping never resolves inherited Object.prototype properties', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'location');
  try {
    for (const [value, expected] of [
      ['constructor', 'string:constructor'],
      ['toString', 'string:toString'],
      ['__proto__', 'string:__proto__'],
      ['own', 'number:42'],
    ]) {
      Object.defineProperty(globalThis, 'location', {
        configurable: true,
        value: {
          hash:
            '#' +
            new URLSearchParams({
              page: 'examples:probe',
              args: JSON.stringify({
                page: 'examples:probe',
                example: 'Mapping:Default',
                values: { variant: value },
              }),
            }),
        },
      });
      const html = renderToStaticMarkup(
        createElement(
          SiteProvider,
          {
            value: { entries: [{ id: 'examples:probe' }], development: false },
          },
          createElement(Canvas, {
            of: {
              title: 'Mapping',
              render: (args) =>
                createElement(
                  'output',
                  null,
                  `${typeof args.variant}:${String(args.variant)}`,
                ),
              controls: {
                variant: {
                  type: 'select',
                  options: ['own'],
                  mapping: { own: 42 },
                },
              },
              examples: { Default: {} },
            },
            example: 'Default',
          }),
        ),
      );
      assert.ok(html.includes(expected), `${value}: ${html.slice(0, 900)}`);
    }
  } finally {
    if (previous) Object.defineProperty(globalThis, 'location', previous);
    else delete globalThis.location;
  }
});
