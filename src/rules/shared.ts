import type { Capture, Event } from '../input.js';

export type Severity = 'error' | 'warning';
export type Finding = {
  code: string;
  severity: Severity;
  at: string;
  message: string;
  fix: string;
};
export type Rule = (
  capture: Capture,
  add: (code: string, at: string, message: string, fix: string, severity?: Severity) => void,
) => void;

export function group(events: Event[], key: (e: Event) => string | undefined) {
  const map = new Map<string, Event[]>();
  for (const event of events) {
    const id = key(event);
    if (id === undefined) continue;
    const bucket = map.get(id) ?? [];
    bucket.push(event);
    map.set(id, bucket);
  }
  return map;
}
export const refs = (events: Event[]) => events.map((e) => e.ref).join(', ');

const formats = new Map<string, Intl.NumberFormat>();
function amount(value: number, code: string) {
  let formatter = formats.get(code);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      currencyDisplay: 'code',
      useGrouping: false,
    });
    formats.set(code, formatter);
  }
  return formatter.format(value);
}
export function difference(actual: number, expected: number, code: string) {
  const a = amount(actual, code),
    b = amount(expected, code);
  return a === b ? undefined : `${a} reported, ${b} expected.`;
}

export const fields: Rule = ({ events }, add) => {
  for (const e of events) {
    if (!e.currency)
      add(
        e.platform + '.currency',
        e.ref,
        'Missing or invalid currency.',
        'Use a supported uppercase ISO 4217 code such as USD.',
      );
    if (e.value === undefined)
      add(
        e.platform + '.value',
        e.ref,
        'Missing or invalid purchase value.',
        'Send a finite, nonnegative number in major currency units.',
      );
  }
};
