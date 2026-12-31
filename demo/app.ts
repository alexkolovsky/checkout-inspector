import { inspect, parseCapture, renderHtml, type Report } from '../src/index.js';
import { scenarios } from '../src/scenarios.js';
import { editor } from './editor.js';
import { inputError, results } from '../src/report.js';
import { guidance } from './guidance.js';

const input = document.querySelector('textarea')!;
const output = document.querySelector<HTMLElement>('#results')!;
const file = document.querySelector<HTMLInputElement>('#file')!;
const buttons = document.querySelectorAll<HTMLButtonElement>('nav button');
const help = document.querySelector<HTMLElement>('#help')!;
const exportArea = document.querySelector<HTMLElement>('#export')!;
const caseLink = document.querySelector<HTMLAnchorElement>('#case')!;
const paint = editor(input);
let revision = 0;
let current: Report | undefined;

function clearReport(message?: string) {
  current = undefined;
  help.hidden = exportArea.hidden = true;
  if (message) output.innerHTML = inputError(message);
  else output.textContent = 'Reading file…';
}

function update(active = -1) {
  revision++;
  paint();
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(active === i)));
  try {
    const report = inspect(parseCapture(input.value));
    output.innerHTML = results(report);
    input.removeAttribute('aria-invalid');
    const next = guidance(report);
    document.querySelector('#topic')!.textContent = next.title;
    document.querySelector('#advice')!.textContent = next.detail;
    caseLink.textContent = next.wallets
      ? 'Read the wallet case study ↗'
      : 'Read the GA4 and Meta case study ↗';
    caseLink.href =
      'https://kolovskiy.com/work/' +
      (next.wallets ? 'wallets' : 'purchase-tracking') +
      '/?utm_source=checkout-inspector&utm_medium=referral&utm_campaign=checkout-inspector&utm_content=demo_case';
    current = report;
    help.hidden = exportArea.hidden = false;
  } catch (error) {
    input.setAttribute('aria-invalid', 'true');
    clearReport((error as Error).message);
  }
}

document.querySelector('#download')!.addEventListener('click', () => {
  if (!current) return;
  const url = URL.createObjectURL(
    new Blob([renderHtml(current)], { type: 'text/html;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.download = 'checkout-inspector-report.html';
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
});

buttons.forEach(
  (button, i) =>
    (button.onclick = () => {
      input.value = JSON.stringify(scenarios[i]!.data, null, 2);
      update(i);
    }),
);
document.querySelector('button#load')!.addEventListener('click', () => file.click());
file.onchange = async () => {
  const selected = file.files?.[0];
  if (!selected) return;
  file.value = '';
  const ticket = ++revision;
  clearReport();
  try {
    const text = await selected.text();
    if (ticket !== revision) return;
    input.value = text;
    update();
  } catch {
    if (ticket === revision) clearReport('Could not read this file.');
  }
};
input.oninput = () => update();
buttons[0]!.click();
