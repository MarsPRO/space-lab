import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { mcpMiddleware } from '../dist/node/mcp.js';
import { visualMiddleware, captureExample } from '../dist/node/visual.js';
import { securityFixture } from './security-fixture.mjs';

function response() {
  return {
    status: 200,
    headers: {},
    body: '',
    setHeader(key, value) {
      this.headers[key] = value;
    },
    writeHead(status, headers = {}) {
      this.status = status;
      Object.assign(this.headers, headers);
      return this;
    },
    end(body = '') {
      this.body = body;
      return this;
    },
  };
}
async function invoke(handler, chunks) {
  const input = Readable.from(chunks);
  input.method = 'POST';
  input.headers = {
    host: '127.0.0.1:6006',
    'content-type': 'application/json',
  };
  const output = response();
  await handler(input, output);
  return output;
}
const { root, config } = await securityFixture();

test('capture shares a per-project concurrency gate and releases it after failure', async () => {
  const run = () =>
    captureExample(root, config, 'http://127.0.0.1:6006', {
      page: 'unknown',
      example: 'Default',
    });
  const results = await Promise.allSettled([run(), run()]);
  const errors = results.map(
    (result) => result.reason?.message ?? 'unexpected success',
  );
  assert.equal(
    errors.filter((error) => /already running/.test(error)).length,
    1,
    errors.join('; '),
  );
  assert.equal(
    errors.filter((error) => /unknown example/.test(error)).length,
    1,
    errors.join('; '),
  );
  await assert.rejects(run(), /unknown example/);
});

test('MCP JSON limit counts UTF-8 bytes rather than JS characters', async () => {
  const body = Buffer.from(
    JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'ping',
      pad: 'ж'.repeat(510_000),
    }),
  );
  assert.ok(body.length > 1_000_000);
  assert.equal((await invoke(mcpMiddleware(root, config), [body])).status, 413);
});

test('MCP decodes UTF-8 once across transport chunks', async () => {
  const body = Buffer.from(
    JSON.stringify({ jsonrpc: '2.0', id: 'ёж', method: 'ping' }),
  );
  const split = body.indexOf(Buffer.from('ё')) + 1;
  const result = await invoke(mcpMiddleware(root, config), [
    body.subarray(0, split),
    body.subarray(split),
  ]);
  assert.equal(JSON.parse(result.body).id, 'ёж');
});

test('visual JSON limit counts bytes', async () => {
  const result = await invoke(visualMiddleware(root, config), [
    Buffer.from(
      JSON.stringify({
        page: 'unknown',
        example: 'Default',
        pad: 'ж'.repeat(1_010_000),
      }),
    ),
  ]);
  assert.equal(result.status, 413);
});

test('capture rejects malformed flags, dimensions, args and globals before launching Chrome', async () => {
  for (const patch of [
    null,
    [],
    { update: 'yes' },
    { visual: 1 },
    { width: '4000' },
    { height: Infinity },
    { args: [] },
    { globals: [] },
  ]) {
    const options =
      patch === null || Array.isArray(patch)
        ? patch
        : { page: 'unknown', example: 'Default', ...patch };
    await assert.rejects(
      captureExample(root, config, 'http://127.0.0.1:6006', options),
      /invalid capture options/i,
    );
  }
});
