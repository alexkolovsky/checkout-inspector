import { identifier, money, object } from '../input.js';
import { group, refs, difference, type Rule } from './shared.js';

export const ga4: Rule = ({ events }, add) => {
  const purchases = events.filter((e) => e.platform === 'ga4');
  for (const e of purchases) {
    if (!e.transaction)
      add(
        'ga4.transaction',
        e.ref,
        'Missing transaction ID.',
        'Use a stable, unique string from the completed order.',
      );
    if ([e.tax, e.shipping].some((n) => n !== undefined && !money(n)))
      add(
        'ga4.charges',
        e.ref,
        'Invalid shipping or tax.',
        'Use separate nonnegative numeric fields.',
      );
    if (!Array.isArray(e.items) || !e.items.length) {
      add(
        'ga4.items',
        e.ref,
        'Missing or empty items array.',
        'Include a line for each purchased item.',
      );
      continue;
    }
    let subtotal = 0,
      complete = true;
    for (const [index, item] of e.items.entries()) {
      const at = `${e.ref} · Item ${index + 1}`;
      if (!object(item) || (!identifier(item.item_id) && !identifier(item.item_name))) {
        add(
          'ga4.item',
          at,
          'Missing item identity.',
          'Supply item_id or item_name as a nonempty string.',
        );
      }
      if (!object(item)) {
        complete = false;
        continue;
      }
      const quantity = item.quantity === undefined ? 1 : item.quantity;
      if (
        !money(quantity) ||
        quantity === 0 ||
        !money(item.price) ||
        (item.discount !== undefined && !money(item.discount))
      ) {
        complete = false;
        add(
          'ga4.item_amount',
          at,
          'Cannot verify the item amount.',
          'Use a discounted unit price, positive quantity and optional nonnegative discount.',
          item.price === undefined &&
            money(quantity) &&
            quantity > 0 &&
            (item.discount === undefined || money(item.discount))
            ? 'warning'
            : 'error',
        );
        continue;
      }
      subtotal += item.price * quantity;
    }
    if (complete && e.currency && e.value !== undefined) {
      const delta = difference(e.value, subtotal, e.currency);
      if (delta)
        add(
          'ga4.subtotal',
          e.ref,
          `Item subtotal differs. ${delta}`,
          'Sum discounted price × quantity. Exclude tax and shipping. Do not subtract the discount twice.',
        );
    }
  }
  for (const list of group(purchases, (e) => e.transaction).values()) {
    if (new Set(list.map((e) => e.orderId)).size > 1)
      add(
        'ga4.reused_id',
        refs(list),
        'One transaction ID identifies different orders.',
        'Generate a unique transaction ID for each order.',
      );
  }
  for (const list of group(purchases, (e) => e.orderId).values()) {
    if (list.length > 1)
      add(
        'ga4.duplicate',
        refs(list),
        'Repeated GA4 purchase records for one order.',
        'Check confirmation reloads, retries and multiple senders. Verify the final count in GA4.',
      );
  }
};
