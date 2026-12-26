import { difference, group, refs, type Rule } from './shared.js';
export const meta: Rule = ({ events }, add) => {
  const purchases = events.filter((e) => e.platform === 'meta');
  for (const e of purchases) {
    if (!e.eventId)
      add(
        'meta.event_id',
        e.ref,
        'Missing event ID.',
        'Share the purchase key between Pixel eventID and CAPI event_id.',
        'warning',
      );
    if (e.name !== 'Purchase')
      add(
        'meta.name',
        e.ref,
        'Expected the standard Purchase event name.',
        'Use Purchase with matching capitalization on both channels.',
      );
    if (!e.orderId)
      add(
        'meta.unlinked',
        e.ref,
        'Cannot link this record to a test order.',
        'Supply the same synthetic orderId for related purchase records.',
        'warning',
      );
  }
  for (const list of group(purchases, (e) => e.eventId).values()) {
    const orders = new Set(list.map((e) => e.orderId).filter(Boolean));
    if (list.some((e) => !e.orderId)) {
      for (const channel of group(list, (e) => e.source).values()) {
        if (channel.length > 1 && channel.some((e) => !e.orderId))
          add(
            'meta.possible_duplicate',
            refs(channel),
            'Repeated event ID on one channel with incomplete order keys.',
            'Link each send to an order before classifying retries.',
            'warning',
          );
      }
    }
    if (orders.size > 1)
      add(
        'meta.reused_id',
        refs(list),
        'One event ID belongs to different orders.',
        'Create an event ID per purchase and persist it across retries.',
      );
  }
  for (const list of group(purchases, (e) => e.orderId).values()) {
    for (const channel of group(list, (e) => e.source).values()) {
      if (channel.length > 1)
        add(
          'meta.duplicate',
          refs(channel),
          `Repeated ${channel[0]!.source} purchase records for one order.`,
          'Check reloads and retries. Verify whether Meta counted more than one conversion.',
        );
    }
    if (!list.some((e) => e.source === 'browser') || !list.some((e) => e.source === 'server'))
      continue;
    const at = refs(list);
    const distinct = (key: 'name' | 'currency' | 'eventId') =>
      new Set(list.map((e) => e[key]).filter(Boolean)).size > 1;
    if (distinct('eventId'))
      add(
        'meta.id_mismatch',
        at,
        'Browser and server IDs differ. One order could count twice.',
        'Generate one ID on order completion. Pass it to Pixel and CAPI unchanged.',
      );
    if (distinct('name'))
      add(
        'meta.name_mismatch',
        at,
        'Browser and server names differ.',
        'Make the Pixel event and server event_name identical.',
      );
    if (distinct('currency'))
      add(
        'meta.currency_mismatch',
        at,
        'Browser and server currencies differ.',
        'Use the settled order currency on both channels.',
      );
    else {
      const baseline = list.find((e) => e.value !== undefined && e.currency);
      if (
        baseline &&
        list.some(
          (e) =>
            e.value !== undefined &&
            e.currency === baseline.currency &&
            difference(e.value, baseline.value!, baseline.currency!),
        )
      )
        add(
          'meta.value_mismatch',
          at,
          'Browser and server amounts differ.',
          'Use one revenue basis and the same rounding on both channels.',
        );
    }
  }
};
