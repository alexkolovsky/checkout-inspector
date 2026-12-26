import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inspect, renderHtml, renderTerminal, parseCapture } from '../src/index.js';

const item = { item_id: 'SKU', price: 12, quantity: 2, discount: 1 };
const ga = {
  platform: 'ga4',
  transaction_id: 'A',
  currency: 'USD',
  value: 24,
  items: [item],
  tax: 4,
  shipping: 3,
};
const browser = {
  platform: 'meta',
  orderId: 'A',
  source: 'browser',
  name: 'Purchase',
  eventID: 'k',
  currency: 'USD',
  value: 31,
};
const server = {
  platform: 'meta',
  orderId: 'A',
  source: 'server',
  event_name: 'Purchase',
  event_id: 'k',
  currency: 'USD',
  value: 31,
};
const order = { id: 'A', currency: 'USD', net: 24, gross: 31, paymentMethod: 'card' };
const codes = (input: unknown) => inspect(input).findings.map((f) => f.code);

test('one purchase with GA4 net and Meta gross reconciles', () => {
  assert.deepEqual(
    codes({ orders: [order], events: [ga, browser, server], metaRevenue: 'gross' }),
    [],
  );
});
test('discount is already reflected in price and shipping and tax are separate', () => {
  assert.deepEqual(codes([ga]), []);
  for (const value of [22, 31]) assert.deepEqual(codes([{ ...ga, value }]), ['ga4.subtotal']);
});
test('common dataLayer clears, unrelated events and omitted quantity', () => {
  const purchase = {
    event: 'purchase',
    ecommerce: { ...ga, value: 12, items: [{ item_name: 'A', price: 12 }] },
  };
  assert.deepEqual(codes(purchase), []);
  const report = inspect({ dataLayer: [{ ecommerce: null }, { event: 'add_to_cart' }, purchase] });
  assert.equal(report.ignored, 2);
  assert.deepEqual(report.findings, []);
  assert.equal(report.events[0]?.ref, 'Event 3');
});
test('zero value and fractional totals round in the currency', () => {
  for (const [price, quantity, value, currency] of [
    [0, 1, 0, 'USD'],
    [0.1, 3, 0.3, 'USD'],
    [1.1234, 1, 1.123, 'KWD'],
    [20.1, 1, 20, 'JPY'],
  ]) {
    assert.deepEqual(
      codes([{ ...ga, items: [{ ...item, price, quantity }], value, currency }]),
      [],
    );
  }
});
for (const [field, value, code] of [
  ['transaction_id', '   ', 'ga4.transaction'],
  ['transaction_id', undefined, 'ga4.transaction'],
  ['currency', 'ZZZ', 'ga4.currency'],
  ['currency', 'usd', 'ga4.currency'],
  ['currency', null, 'ga4.currency'],
  ['value', undefined, 'ga4.value'],
  ['value', '24', 'ga4.value'],
  ['value', -1, 'ga4.value'],
  ['items', null, 'ga4.items'],
  ['items', [], 'ga4.items'],
  ['items', [null], 'ga4.item'],
  ['items', [{ price: 24 }], 'ga4.item'],
  ['items', [{ ...item, quantity: 0 }], 'ga4.item_amount'],
  ['items', [{ ...item, price: '12' }], 'ga4.item_amount'],
  ['tax', -1, 'ga4.charges'],
] as const)
  test(`flags ${field} ${JSON.stringify(value)}`, () => {
    assert.deepEqual(codes([{ ...ga, [field]: value }]), [code]);
  });
test('duplicate records differ from reused transaction IDs', () => {
  assert.deepEqual(codes([ga, ga]), ['ga4.duplicate']);
  assert.deepEqual(codes([ga, { ...ga, orderId: 'B' }]), ['ga4.reused_id']);
});
test('matching pair has one shared alias', () => {
  const report = inspect([browser, server]);
  assert.equal(report.events[0]?.key, report.events[1]?.key);
  assert.match(renderTerminal(report), /Matching pair/);
  assert.equal(report.findings.length, 0);
});
test('missing id is advisory and does not imply a mismatch', () => {
  const report = inspect([browser, { ...server, event_id: '' }]);
  assert.equal(report.warnings, 1);
  assert.equal(report.findings[0]?.code, 'meta.event_id');
});
test('different IDs flag risk, not a confirmed double count', () => {
  const report = inspect([browser, { ...server, event_id: 'K' }]);
  assert.deepEqual(
    report.findings.map((f) => f.code),
    ['meta.id_mismatch'],
  );
  assert.match(renderTerminal(report), /could count twice/);
});
test('wrong names, currency and amounts are distinct findings', () => {
  assert.deepEqual(codes([browser, { ...server, event_name: 'purchase' }]), [
    'meta.name',
    'meta.name_mismatch',
  ]);
  assert.deepEqual(codes([browser, { ...server, value: 32 }]), ['meta.value_mismatch']);
  assert.deepEqual(codes([browser, { ...server, value: 32, currency: 'EUR' }]), [
    'meta.currency_mismatch',
  ]);
  assert.deepEqual(codes([{ ...server, currency: 'XYZ', value: undefined }]), [
    'meta.currency',
    'meta.value',
  ]);
});
test('detects multiple sends per source, including a third row', () => {
  assert.deepEqual(codes([server, browser, server]), ['meta.duplicate']);
  assert.deepEqual(codes([server, { ...server, orderId: 'B' }]), ['meta.reused_id']);
});
test('unlinked records are never grouped by amount', () => {
  const unlinked = { ...browser, orderId: undefined };
  assert.deepEqual(codes([unlinked, unlinked]), [
    'meta.unlinked',
    'meta.unlinked',
    'meta.possible_duplicate',
  ]);
});
test('empty order list is authoritative while absent orders skip reconciliation', () => {
  assert.deepEqual(codes({ events: [ga] }), []);
  assert.deepEqual(codes({ events: [ga], orders: [] }), ['order.unexpected']);
  assert.deepEqual(codes({ events: [], orders: [order] }), ['order.missing', 'order.missing']);
  assert.deepEqual(codes({ events: [ga], orders: [order], expected: ['ga4'] }), []);
});
test('Meta basis must be explicitly selected and available', () => {
  const data = { events: [browser], orders: [order], expected: ['meta'] };
  assert.deepEqual(codes(data), []);
  assert.deepEqual(codes({ ...data, metaRevenue: 'net' }), ['order.value']);
  assert.deepEqual(
    codes({ ...data, orders: [{ ...order, net: undefined }], metaRevenue: 'net' }),
    [],
  );
});
test('checks settlement only with explicit labels and avoids cross-currency comparisons', () => {
  assert.deepEqual(
    codes({
      orders: [order],
      events: [{ ...ga, paymentMethod: 'wallet', currency: 'EUR' }, browser],
    }),
    ['order.currency', 'order.payment'],
  );
});
test('malformed envelopes are rejected, including duplicate order keys', () => {
  for (const data of [
    null,
    {},
    [],
    { events: null },
    { events: [{}] },
    [false],
    { orders: [order, order], events: [] },
    { events: [ga], metaRevenue: 'total' },
    { events: [ga], expected: [] },
    [{ ...browser, source: 'web' }],
    [{ event: 'purchase' }],
  ])
    assert.throws(() => inspect(data));
});
test('reports exclude identifiers, raw personal fields and markup', () => {
  const secret = '<script>alert("private@example.test")</script>';
  const report = inspect([
    { ...ga, transaction_id: secret, customer: secret, items: [{ item_name: secret, price: 24 }] },
  ]);
  for (const value of [JSON.stringify(report), renderTerminal(report), renderHtml(report)])
    assert(!value.includes(secret));
  report.findings.push({
    code: secret,
    severity: 'error',
    message: secret,
    fix: secret,
    at: secret,
  });
  assert.doesNotMatch(renderHtml(report), /<script>/);
  assert.throws(() => parseCapture('{"private":'), /^Error: Invalid JSON/);
});
test('all documented scenarios have reproducible results', () => {
  for (const [file, errors] of Object.entries({
    matched: 0,
    mismatch: 1,
    revenue: 2,
    reconciled: 0,
  })) {
    const report = inspect(parseCapture(readFileSync(`examples/${file}.json`, 'utf8')));
    assert.equal(report.errors, errors);
  }
});
