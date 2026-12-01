import { request } from 'node:http';
import { mkdtemp, mkdir, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';

export function http(
  port,
  path,
  { method = 'GET', headers = {}, body = '' } = {},
) {
  return new Promise((resolve, reject) => {
    const call = request(
      { hostname: '127.0.0.1', port, path, method, headers },
      (response) => {
        const chunks = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () =>
          resolve({
            status: response.statusCode,
            headers: response.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          }),
        );
      },
    );
    call.on('error', reject);
    call.end(body);
  });
}

export async function securityFixture() {
  const root = await mkdtemp(resolve(tmpdir(), 'space-lab-security-'));
  await writeFile(
    resolve(root, 'package.json'),
    '{"private":true,"type":"module"}',
  );
  await mkdir(resolve(root, 'node_modules'));
  for (const name of [
    'react',
    'react-dom',
    '@testing-library',
    'axe-core',
    'playwright',
  ]) {
    await symlink(
      resolve('node_modules', name),
      resolve(root, 'node_modules', name),
      'junction',
    );
  }
  await writeFile(
    resolve(root, 'Guide.md'),
    '# Security fixture\n\nPublic fixture, not private data.',
  );
  await writeFile(
    resolve(root, 'Probe.examples.jsx'),
    `export default {title:'Probe',render:()=> <p id="security-probe">Trusted example</p>,examples:{Default:{}}};`,
  );
  return {
    root,
    config: {
      name: 'Security fixture',
      version: 'test',
      content: ['Guide.md', 'Probe.examples.jsx'],
    },
  };
}
