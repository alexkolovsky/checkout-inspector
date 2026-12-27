import type { Report } from '../src/index.js';

// Only fixed editorial text is displayed here. Never append capture fields or
// the selected diagnosis to an outbound URL.
export function guidance(report: Report) {
  const code = report.findings[0]?.code;
  if (!code) {
    return {
      title: 'Does the next order count separately?',
      detail:
        'Place a second test order with a fresh ID. Confirm both orders appear exactly once in the destination platform.',
    };
  }
  if (code === 'order.payment') {
    return {
      title: 'Which payment method settled the order?',
      detail:
        'In a test checkout, open a wallet, cancel it and pay by card. Compare the reported method with the captured payment.',
      wallets: true,
    };
  }
  if (code === 'ga4.subtotal' || code === 'ga4.charges') {
    return {
      title: 'Does GA4 purchase value include shipping or tax?',
      detail:
        'Try a test order with $80 of merchandise, $6 shipping and $8 tax. The payment is $94. GA4 purchase value should be $80.',
    };
  }
  if (code === 'ga4.duplicate' || code === 'ga4.reused_id') {
    return {
      title: 'What happens on a page refresh?',
      detail:
        'Reload a test confirmation page and compare the transaction IDs. A retry should keep the original ID. A new order needs a different one.',
    };
  }
  if (['meta.reused_id', 'meta.duplicate', 'meta.possible_duplicate'].includes(code)) {
    return {
      title: 'Which purchase triggered each event?',
      detail:
        'Run two test orders. Compare the browser and server IDs for each one. Retries should keep the same ID, and separate purchases need distinct IDs.',
    };
  }
  if (code.startsWith('ga4.')) {
    return {
      title: 'What did the purchase tag receive?',
      detail:
        'Preview one test checkout in Tag Manager. Check the transaction ID, items, currency and value at the moment the purchase tag fires.',
    };
  }
  if (code === 'order.missing' || code === 'order.unexpected' || code === 'meta.unlinked') {
    return {
      title: 'Are both records from the same checkout?',
      detail:
        'Trace one test order from confirmation to the event log. Compare the order key, time window and consent state before changing the integration.',
    };
  }
  if (code.includes('currency') || code.includes('value')) {
    return {
      title: 'Which total did the event use?',
      detail:
        'Compare a test payment with the order currency and the item subtotal. Check whether the integration includes shipping and tax in its total.',
    };
  }
  return {
    title: 'Where do the two events diverge?',
    detail:
      'Follow one test purchase from the browser to the server. Compare the event names and IDs, then retry the server job and check that the original ID survives.',
  };
}
