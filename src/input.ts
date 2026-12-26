export type Platform = 'ga4' | 'meta';
export type Revenue = 'net' | 'gross';
export interface Order {
  id: string;
  currency: string;
  net?: number;
  gross?: number;
  paymentMethod?: string;
}
export interface Event {
  ref: string;
  platform: Platform;
  orderId?: string;
  transaction?: string;
  source: 'ga4' | 'browser' | 'server';
  name?: string;
  eventId?: string;
  currency?: string;
  value?: number;
  paymentMethod?: string;
  items?: unknown;
  shipping?: unknown;
  tax?: unknown;
}
export interface Capture {
  orders?: Order[];
  events: Event[];
  expected: Platform[];
  metaRevenue?: Revenue;
  ignored: number;
}
export function object(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}
export function identifier(value: unknown) {
  return typeof value === 'string' && value.trim() ? value : undefined;
}
export function money(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n) && n >= 0;
}
const currencies = new Set(Intl.supportedValuesOf('currency'));
export function currency(value: unknown): value is string {
  return typeof value === 'string' && currencies.has(value);
}
function order(input: unknown, index: number): Order {
  const error = new Error(
    `Order ${index + 1} needs an id, a supported uppercase currency and valid optional amounts or paymentMethod.`,
  );
  if (!object(input)) throw error;
  const id = identifier(input.id);
  const { net, gross, currency: code } = input;
  const paymentMethod = identifier(input.paymentMethod);
  if (
    !id ||
    !currency(code) ||
    (net !== undefined && !money(net)) ||
    (gross !== undefined && !money(gross)) ||
    (input.paymentMethod !== undefined && !paymentMethod)
  )
    throw error;
  return { id, currency: code, net, gross, paymentMethod };
}
function event(raw: unknown, index: number): Event | undefined {
  const ref = `Event ${index + 1}`;
  const invalid = new Error(`${ref} must be a GA4 or Meta purchase record or a dataLayer object.`);
  if (!object(raw)) throw invalid;
  const dataLayer = raw.platform === undefined && ('event' in raw || 'ecommerce' in raw);
  if (dataLayer && raw.event !== 'purchase') {
    if (typeof raw.event === 'string' || raw.ecommerce === null) return;
    throw invalid;
  }
  const data = dataLayer ? raw.ecommerce : raw;
  if (!object(data)) throw invalid;
  const platform = dataLayer ? 'ga4' : raw.platform;
  if (platform !== 'ga4' && platform !== 'meta') throw invalid;
  if (platform === 'meta' && raw.source !== 'browser' && raw.source !== 'server')
    throw new Error(`${ref} needs a browser or server source.`);
  const source = platform === 'ga4' ? 'ga4' : (raw.source as 'browser' | 'server');

  if (platform === 'ga4' && !dataLayer && raw.name !== undefined && raw.name !== 'purchase')
    throw invalid;
  const transaction = identifier(data.transaction_id);
  const explicit = identifier(raw.orderId);
  if (raw.orderId !== undefined && !explicit)
    throw new Error(`${ref} needs a nonempty string orderId.`);
  const name = identifier(data.name ?? data.event_name ?? data.event);
  const eventId = identifier(data.eventId ?? (source === 'browser' ? data.eventID : data.event_id));
  return {
    ref,
    platform,
    source,
    transaction,
    orderId: explicit ?? (platform === 'ga4' ? transaction : undefined),
    name,
    eventId,
    items: data.items,
    value: money(data.value) ? data.value : undefined,
    currency: currency(data.currency) ? data.currency : undefined,
    paymentMethod: identifier(data.paymentMethod),
    shipping: data.shipping,
    tax: data.tax,
  };
}
export function normalize(input: unknown): Capture {
  const envelope =
    object(input) && ('events' in input || 'orders' in input || 'dataLayer' in input);
  const data: Record<string, unknown> = envelope
    ? input
    : { events: Array.isArray(input) ? input : [input] };
  const { expected = ['ga4', 'meta'], metaRevenue } = data;
  if (
    !Array.isArray(expected) ||
    !expected.length ||
    !expected.every((p) => p === 'ga4' || p === 'meta')
  )
    throw new Error('expected must list ga4 and/or meta.');
  if (metaRevenue !== undefined && metaRevenue !== 'net' && metaRevenue !== 'gross')
    throw new Error('metaRevenue must be net or gross.');
  if (data.orders !== undefined && !Array.isArray(data.orders))
    throw new Error('orders must be an array.');
  const orders = data.orders?.map(order);
  if (orders && new Set(orders.map((o) => o.id)).size !== orders.length)
    throw new Error('Each order needs a unique id.');
  if (data.events !== undefined && data.dataLayer !== undefined)
    throw new Error('Use events or dataLayer, not both.');
  const raw = data.events === undefined ? data.dataLayer : data.events;
  if (!Array.isArray(raw)) throw new Error('Supply an events or dataLayer array.');
  const events = raw.map(event).filter((e) => e !== undefined);
  if (!events.length && !orders?.length)
    throw new Error('No purchase records or reference orders found.');
  return {
    events,
    orders,
    expected: [...new Set<Platform>(expected)],
    metaRevenue,
    ignored: raw.length - events.length,
  };
}
export function parseCapture(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON. Check quotes, commas and brackets.');
  }
}
