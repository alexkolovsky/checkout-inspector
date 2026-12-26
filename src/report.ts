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

export const masthead = `<header><div><i aria-hidden="true"></i>Checkout Inspector</div><small>Local analysis</small></header>`;
export function results(report: Report) {
  const findings = report.findings
    .map(
      (f) =>
        `<section class="finding"><small>${escape(f.severity)} / ${escape(f.code)}</small><h3>${escape(f.message)}</h3><p>${escape(f.fix)}</p><code>${escape(f.at)}</code></section>`,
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
  const rows = report.events
    .map(
      (e) =>
        `<div class="line"><div><strong>${escape(label(e))}</strong><small>${escape(e.ref)} · ${escape(e.order)}</small></div><b>${escape(e.key)}</b><code>${escape(e.amount)}</code></div>`,
    )
    .join('');
  return `<article><div class="stamp"><small>Event trace</small><strong>${escape(summary(report))}</strong></div>
 <div class="slip ${signal}">${rows || '<p>No purchase records</p>'}<p class="scope">${escape(scope(report))}</p></div>
 </article>${findings}<section class="note">${escape(note(report))}</section>`;
}
export function head(script = false) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; ${script ? "script-src 'unsafe-inline';" : ''} form-action 'none'; base-uri 'none'">
 <title>Checkout Inspector</title><style>${css}</style></head>`;
}
export function renderHtml(report: Report) {
  return `${head()}<body><main class="standalone">${masthead}<h1>Purchase report<span>.</span></h1>${results(report)}</main></body></html>`;
}
