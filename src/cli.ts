#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { inspect, parseCapture, renderHtml, renderTerminal } from './index.js';
import { scenarios } from './scenarios.js';

const help = `checkout-inspector demo
checkout-inspector inspect <file.json> [--json | --report html] [--output path] [--fail-on warning|error]

By default reports go to stdout. Exit 1 means a finding met the requested threshold.
Usage, input and file errors exit 2. Use synthetic, redacted data.`;

async function main() {
  let args;
  try {
    args = parseArgs({
      allowPositionals: true,
      options: {
        help: { type: 'boolean', short: 'h' },
        json: { type: 'boolean' },
        report: { type: 'string' },
        output: { type: 'string' },
        'fail-on': { type: 'string' },
      },
    });
  } catch {
    throw new Error('Invalid arguments. See --help.');
  }
  const { values, positionals } = args;
  if (values.help) {
    console.log(help);
    return;
  }
  const [command, file] = positionals;
  const mode = values.json ? 'json' : (values.report ?? 'terminal');
  const fail = values['fail-on'];
  if (
    (command === 'demo'
      ? positionals.length !== 1
      : command !== 'inspect' || positionals.length !== 2) ||
    (values.json && values.report !== undefined) ||
    !['terminal', 'json', 'html'].includes(mode) ||
    (fail !== undefined && !['warning', 'error'].includes(fail))
  )
    throw new Error(help);
  const input =
    command === 'demo'
      ? scenarios[0]!.data
      : parseCapture(
          await readFile(file!, 'utf8').catch(() => {
            throw new Error('Cannot read input file. Check the path and permissions.');
          }),
        );
  const report = inspect(input);
  const output =
    mode === 'json'
      ? JSON.stringify(report, null, 2)
      : mode === 'html'
        ? renderHtml(report)
        : renderTerminal(report);
  if (values.output !== undefined)
    await writeFile(values.output, output + '\n', { flag: 'wx' }).catch(() => {
      throw new Error('Cannot create output. Choose a new writable path.');
    });
  else process.stdout.write(output + '\n');
  if (fail && (report.errors || (fail === 'warning' && report.warnings))) process.exitCode = 1;
}
main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 2;
});
