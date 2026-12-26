import { normalize, type Platform } from './input.js';
import { ga4 } from './rules/ga4.js';
import { meta } from './rules/meta.js';
import { reconcile } from './rules/orders.js';
import { fields, type Finding, type Rule } from './rules/shared.js';
export { parseCapture } from './input.js';
export type { Order, Platform, Revenue } from './input.js';
export type { Finding, Severity } from './rules/shared.js';
export { renderHtml, renderTerminal } from './report.js';

const rules: Rule[] = [fields, ga4, meta, reconcile];

export interface Receipt {
  ref: string;
  order: string;
  platform: Platform;
  source: 'ga4' | 'browser' | 'server';
  key: string;
  amount: string;
}
export interface Report {
  orders: number | null;
  events: Receipt[];
  ignored: number;
  findings: Finding[];
  errors: number;
  warnings: number;
  metaRevenue: 'net' | 'gross' | null;
}

/** Validate unknown JSON at the boundary and return a shareable projection without raw IDs. */
export function inspect(input: unknown): Report {
  const capture = normalize(input);
  const findings: Finding[] = [];
  for (const rule of rules)
    rule(capture, (code, at, message, fix, severity = 'error') =>
      findings.push({ code, at, message, fix, severity }),
    );
  findings.sort((a, b) => Number(a.severity === 'warning') - Number(b.severity === 'warning'));
  const orders = new Map(capture.orders?.map((order, index) => [order.id, index + 1]));
  const keys = { ga4: new Map<string, number>(), meta: new Map<string, number>() };
  function alias(pool: Map<string, number>, value: string | undefined, label: string) {
    if (!value) return '—';
    if (!pool.has(value)) pool.set(value, pool.size + 1);
    return `${label} ${String(pool.get(value)).padStart(2, '0')}`;
  }
  const events = capture.events.map((e) => ({
    ref: e.ref,
    order: alias(orders, e.orderId, 'Order'),
    platform: e.platform,
    source: e.source,
    key: alias(
      keys[e.platform],
      e.platform === 'ga4' ? e.transaction : e.eventId,
      e.platform === 'ga4' ? 'TX' : 'ID',
    ),
    amount: e.currency && e.value !== undefined ? `${e.currency} ${e.value}` : '—',
  }));
  const errors = findings.filter((f) => f.severity === 'error').length;
  return {
    orders: capture.orders?.length ?? null,
    events,
    ignored: capture.ignored,
    findings,
    errors,
    warnings: findings.length - errors,
    metaRevenue: capture.metaRevenue ?? null,
  };
}
