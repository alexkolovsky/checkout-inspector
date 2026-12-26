import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const run = (...args: string[]) =>
  spawnSync(process.execPath, ['dist/cli.js', ...args], { encoding: 'utf8' });
test('demo and normal inspection default to success with findings', () => {
  assert.match(run('demo').stdout, /meta.id_mismatch/);
  assert.equal(run('inspect', 'examples/mismatch.json').status, 0);
  assert.equal(run('inspect', 'examples/matched.json', '--fail-on', 'error').status, 0);
});
test('failure thresholds preserve machine output', () => {
  const result = run('inspect', 'examples/revenue.json', '--fail-on', 'error', '--json');
  assert.equal(result.status, 1);
  assert.equal(result.stderr, '');
  assert.equal(JSON.parse(result.stdout).errors, 2);
});
test('HTML stdout is standalone, bad arguments produce usage errors', () => {
  assert.match(
    run('inspect', 'examples/mismatch.json', '--report', 'html').stdout,
    /^<!doctype html>/,
  );
  for (const args of [
    ['demo', '--json', '--report', 'html'],
    ['demo', '--fail-on', 'info'],
    ['inspect'],
    ['inspect', 'missing.json'],
    ['--oops'],
  ])
    assert.equal(run(...args).status, 2);
});
test('warning gates, malformed JSON privacy and no overwrites', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'checkout-inspector-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'file.json');
  writeFileSync(file, '{"secret-data"');
  const invalid = run('inspect', file);
  assert.equal(invalid.status, 2);
  assert.doesNotMatch(invalid.stderr, /secret-data/);
  writeFileSync(
    file,
    JSON.stringify([
      {
        platform: 'meta',
        source: 'browser',
        name: 'Purchase',
        orderId: '1',
        currency: 'USD',
        value: 0,
      },
    ]),
  );
  assert.equal(run('inspect', file, '--fail-on', 'error').status, 0);
  assert.equal(run('inspect', file, '--fail-on', 'warning').status, 1);
  const out = join(dir, 'report.html');
  assert.equal(run('inspect', file, '--output', out, '--report', 'html').status, 0);
  assert.match(readFileSync(out, 'utf8'), /Purchase report/);
  assert.equal(run('demo', '--output', file).status, 2);
});
