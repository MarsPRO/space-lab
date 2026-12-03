import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const files = [
  'tests/cli-init.test.mjs',
  'tests/runtime.test.mjs',
  'tests/routes.test.mjs',
  'tests/i18n.test.mjs',
  'tests/theme.test.mjs',
  'tests/http-security.test.mjs',
  'tests/input-security.test.mjs',
  'tests/mapping-security.test.mjs',
  'tests/path-url-security.test.mjs',
  'tests/distribution.test.mjs',
  'tests/documentation-navigation.test.mjs',
  'tests/api-surface.test.mjs',
];

const result = spawnSync(process.execPath, ['--test', ...files], {
  cwd: root,
  stdio: 'inherit',
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
