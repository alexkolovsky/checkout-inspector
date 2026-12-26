import { difference, group, type Rule } from './shared.js';
export const reconcile: Rule = ({ orders, events, expected, metaRevenue }, add) => {
  if (!orders) return;
  const byId = group(events, (e) => e.orderId);
  const ids = new Set(orders.map((o) => o.id));
  for (const e of events) {
    if (e.orderId && !ids.has(e.orderId))
      add(
        'order.unexpected',
        e.ref,
        'Purchase has no matching order.',
        'Check the capture window and the order key.',
      );
  }
  for (const [index, order] of orders.entries()) {
    const list = byId.get(order.id) ?? [];
    const ref = `Order ${index + 1}`;
    for (const platform of expected) {
      if (!list.some((e) => e.platform === platform))
        add(
          'order.missing',
          ref,
          `No linked ${platform === 'ga4' ? 'GA4' : 'Meta'} purchase.`,
          'Check consent, the capture window, the order key and the confirmation trigger.',
        );
    }
    for (const e of list) {
      const at = `${ref} · ${e.ref}`;
      if (e.paymentMethod && order.paymentMethod && e.paymentMethod !== order.paymentMethod)
        add(
          'order.payment',
          at,
          'Reported payment method differs from settlement.',
          'Use the final payment record, not a wallet button click.',
          'warning',
        );
      if (!e.currency) continue;
      if (e.currency !== order.currency) {
        add(
          'order.currency',
          at,
          'Order and event currencies differ.',
          'Check the settlement currency before comparing revenue.',
        );
        continue;
      }
      if (e.value === undefined) continue;
      const basis = e.platform === 'ga4' ? 'net' : metaRevenue;
      if (!basis) continue;
      const amount = order[basis];
      if (amount === undefined) continue;
      const delta = difference(e.value, amount, e.currency);
      if (delta)
        add(
          'order.value',
          at,
          `Order ${basis} differs. ${delta}`,
          `Compare with the order’s ${basis} amount in the same currency.`,
        );
    }
  }
};
