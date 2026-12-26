import { inspect, parseCapture } from '../src/index.js';
import { scenarios } from '../src/scenarios.js';
import { results } from '../src/report.js';

const input = document.querySelector('textarea')!;
const output = document.querySelector<HTMLElement>('#results')!;
const file = document.querySelector<HTMLInputElement>('#file')!;
const buttons = document.querySelectorAll<HTMLButtonElement>('nav button');
let revision = 0;
function update(active = -1) {
  revision++;
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(active === i)));
  try {
    output.innerHTML = results(inspect(parseCapture(input.value)));
  } catch (error) {
    output.textContent = (error as Error).message;
  }
}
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
  try {
    const text = await selected.text();
    if (ticket !== revision) return;
    input.value = text;
    update();
  } catch {
    if (ticket === revision) output.textContent = 'Could not read this file.';
  }
};
input.oninput = () => update();
buttons[0]!.click();
