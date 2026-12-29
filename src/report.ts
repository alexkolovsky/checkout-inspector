import { icon } from './icons.js';
import type { Receipt, Report } from './index.js';
import { css } from './styles.js';

const escape = (text: string) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
const labels = { browser: 'Meta Pixel', server: 'Meta CAPI', ga4: 'GA4' };
function label(event: Receipt) {
  return labels[event.source];
}
function summary(report: Report) {
  const { errors, warnings } = report;
  return `${errors} error${errors === 1 ? '' : 's'} · ${warnings} warning${warnings === 1 ? '' : 's'}`;
}
function note(report: Report) {
  const { events } = report;
  if (report.findings.length) return 'Check delivery and final counts in the platform tools.';
  if (
    events.length === 2 &&
    events[0]!.platform === 'meta' &&
    events[1]!.platform === 'meta' &&
    events[0]!.source !== events[1]!.source &&
    events[0]!.order === events[1]!.order
  )
    return 'Matching pair. The event names and IDs agree. Verify receipt and deduplication in Meta Test Events.';
  return 'No discrepancies found in the supplied fields. Delivery and attribution remain unverified.';
}
export function renderTerminal(report: Report) {
  return [
    `Checkout Inspector  /  ${summary(report)}`,
    ...report.events.map((e) => `${e.ref}  ${e.order}  ${label(e)}  ${e.key}  ${e.amount}`),
    ...report.findings.map(
      (f) => `\n${f.severity.toUpperCase()} ${f.code} · ${f.at}\n${f.message}\n→ ${f.fix}`,
    ),
    '',
    note(report),
    scope(report),
  ].join('\n');
}
function scope(report: Report) {
  return [
    report.orders === null ? 'No order ledger supplied.' : `Reference orders: ${report.orders}.`,
    report.events.some((e) => e.platform === 'meta')
      ? `Meta order basis: ${report.metaRevenue ?? 'unset'}.`
      : '',
    report.ignored ? `Ignored dataLayer rows: ${report.ignored}.` : '',
    'IDs are local aliases.',
  ]
    .filter(Boolean)
    .join(' ');
}

export const masthead = `<h1><svg aria-hidden="true" width="32" height="34" viewBox="0 0 32 34" fill="none">
<path fill="currentColor" d="M3 3a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2v29l-4.33-3-4.34 3L16 29l-4.33 3-4.34-3L3 32z"/>
<path stroke="white" stroke-width="2.5" d="M9 9h14M9 15h14M9 21h8"/></svg>Checkout Inspector</h1>
<span class="local">${icon('lock')}Runs locally</span>`;

function counts({ errors, warnings }: Report) {
  if (!errors && !warnings) return `<span class="pass">${icon('check')}No issues</span>`;
  return `<span class="${errors ? 'error' : ''}">${icon('error')}${errors} error${errors === 1 ? '' : 's'}</span>
  <span class="${warnings ? 'warning' : ''}">${icon('warning')}${warnings} warning${warnings === 1 ? '' : 's'}</span>`;
}

export function inputError(message: string) {
  return `<div class="tools"><h2>${icon('trace')}Event trace</h2></div>
  <p class="input-error">${icon('error')}${escape(message)}</p>`;
}

export function results(report: Report) {
  const findings = report.findings
    .map(
      (f) =>
        `<section class="finding">
        <div class="rule"><code class="${f.severity === 'warning' ? 'warning' : 'error'}">${icon(f.severity)}<span class="sr-only">${escape(f.severity)} </span>${escape(f.code)}</code><span>${escape(f.at)}</span></div>
        <h3>${escape(f.message)}</h3>
        <p><strong>Suggested fix</strong>${escape(f.fix)}</p>
        </section>`,
    )
    .join('');
  const [first, second] = report.events;
  const pair =
    report.events.length === 2 &&
    first?.platform === 'meta' &&
    second?.platform === 'meta' &&
    first.source !== second.source &&
    first.order === second.order &&
    first.order !== '—' &&
    first.key !== '—' &&
    second.key !== '—';
  const signal = pair ? (first.key === second.key ? 'same' : 'different') : '';
  const hasMeta = report.events.some((event) => event.platform === 'meta');
  const hasGA4 = report.events.some((event) => event.platform === 'ga4');
  const idLabel = hasMeta && hasGA4 ? 'ID' : hasGA4 ? 'Transaction ID' : 'Event ID';
  const rows = report.events
    .map(
      (e) =>
        `<tr><td><div class="source">${icon(e.source)}<div>${escape(label(e))}<small>${escape(e.ref)}</small></div></div></td>
        <td>${escape(e.order)}</td><td><code>${escape(e.key)}</code></td><td>${escape(e.amount)}</td></tr>`,
    )
    .join('');
  return `<article>
  <div class="tools"><h2>${icon('trace')}Event trace</h2>${counts(report)}</div>
  <div class="trace">
  <table aria-label="Purchase events"><thead><tr><th>Source</th><th>Order</th><th>${idLabel}</th><th>Value</th></tr></thead>
  <tbody class="${signal}">${rows || '<tr><td colspan="4">No purchase records</td></tr>'}</tbody></table>
  <p class="scope">${escape(scope(report))}</p>
  </div>
  ${findings}
  <p class="note">${icon(report.findings.length ? 'info' : 'check')}${escape(note(report))}</p>
  </article>`;
}
export function head(demoCss = '') {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; ${demoCss ? "script-src 'unsafe-inline';" : ''} form-action 'none'; base-uri 'none'">
 <title>Checkout Inspector</title><style>${css}${demoCss}</style></head>`;
}
export function renderHtml(report: Report) {
  return `${head()}<body><main class="standalone"><header class="bar">${masthead}</header><h2>Purchase report</h2>${results(report)}</main></body></html>`;
}
