const order = { id: 'TEST-42', currency: 'USD', net: 80, gross: 94, paymentMethod: 'card' };
const pixel = {
  platform: 'meta',
  source: 'browser',
  orderId: order.id,
  name: 'Purchase',
  eventID: 'sale-42',
  currency: 'USD',
  value: 94,
};
const server = {
  platform: 'meta',
  source: 'server',
  orderId: order.id,
  event_name: 'Purchase',
  event_id: 'sale-42',
  currency: 'USD',
  value: 94,
};
const meta = { orders: [order], expected: ['meta'], metaRevenue: 'gross' };
export const scenarios = [
  {
    title: 'Different IDs',
    data: { ...meta, events: [pixel, { ...server, event_id: 'retry-42' }] },
  },
  { title: 'Matching pair', data: { ...meta, events: [pixel, server] } },
  {
    title: 'GA4 revenue',
    data: {
      orders: [order],
      expected: ['ga4'],
      events: [
        {
          event: 'purchase',
          ecommerce: {
            transaction_id: order.id,
            value: 94,
            currency: 'USD',
            shipping: 6,
            tax: 8,
            items: [{ item_id: 'JOURNAL', quantity: 2, price: 40, discount: 5 }],
          },
        },
      ],
    },
  },
];
