# Rule reference

A finding describes the submitted records. A duplicate record is direct evidence of repeated entries in this capture. A mismatched browser/server pair signals a risk of double counting. Neither proves how many conversions a platform processed.

## Evidence and policy

Google’s [purchase event reference](https://developers.google.com/analytics/devguides/collection/ga4/reference/events#purchase) defines item identity, quantity defaults, currency and the item-based value calculation. [Google’s transaction ID guidance](https://support.google.com/analytics/answer/12313109?hl=en) covers web-stream deduplication and the risk of empty identifiers. See also [GA4 ecommerce examples](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce).

Meta’s [deduplication guide](https://developers.facebook.com/docs/marketing-api/conversions-api/deduplicate-pixel-and-server-events/) and [server event parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/server-event/) describe matching names and IDs for corresponding events. Meta documents a 48-hour matching window. This tool cannot see arrival times or dataset routing. A missing event ID is advisory because the ID-based approach is one deduplication method.

The following severities are local test policies. In particular, the inspector expects measurable values, comparable currency, positive item quantities and one completed purchase per order per channel. These choices are stricter than simply checking whether an endpoint accepts a request.

## Errors unless marked warning

| Code                                            | Evidence and next action                                                                                                       |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `ga4.transaction`                               | Missing or blank transaction ID. Persist one per completed order.                                                              |
| `ga4.reused_id`                                 | One transaction ID maps to multiple explicit order keys. Check ID generation.                                                  |
| `ga4.duplicate`                                 | Repeated GA4 rows for an order. Check page reloads and retries.                                                                |
| `ga4.currency`, `meta.currency`                 | Missing or unsupported currency. Send the uppercase order currency.                                                            |
| `ga4.value`, `meta.value`                       | Missing, negative or nonnumeric amount. Zero is valid.                                                                         |
| `ga4.charges`                                   | Invalid shipping or tax field. Keep these separate.                                                                            |
| `ga4.items`                                     | Items missing, empty or not an array.                                                                                          |
| `ga4.item`                                      | Invalid row or missing item ID and name.                                                                                       |
| `ga4.item_amount`                               | Invalid price, quantity or discount. Missing price alone is a warning. Unverifiable amounts suppress subtotal comparisons.     |
| `ga4.subtotal`                                  | Sum of discounted unit price × quantity differs from value. Exclude shipping and tax.                                          |
| `meta.event_id`                                 | **Warning**. No usable ID for checking a browser/server pair.                                                                  |
| `meta.unlinked`                                 | **Warning**. No order key. Supply one to enable pairing and reconciliation.                                                    |
| `meta.possible_duplicate`                       | **Warning**. One channel repeats an ID with incomplete order keys.                                                             |
| `meta.duplicate`                                | Multiple purchase records from the same source for one order. Inspect retries and duplicate senders.                           |
| `meta.reused_id`                                | Same ID linked to distinct orders. Check key persistence.                                                                      |
| `meta.name`, `meta.name_mismatch`               | Wrong or missing standard purchase name, or different names across linked records. Match case.                                 |
| `meta.id_mismatch`                              | Multiple nonblank IDs in a group with both sources. Share a single ID.                                                         |
| `meta.currency_mismatch`, `meta.value_mismatch` | Conflicting currencies or different amounts within one currency across a group containing both sources. Align settlement data. |
| `order.missing`, `order.unexpected`             | No linked record for an expected platform, or a key outside the ledger. Check the capture scope and consent.                   |
| `order.currency`, `order.value`                 | Different currencies or mismatched amounts on the configured basis. No exchange rates are inferred.                            |
| `order.payment`                                 | **Warning**. Explicit final and reported payment methods differ. Check settlement after wallet cancellation.                   |

For a given order, every supplied Meta row is considered a purchase candidate. A malformed name gets its own finding and still participates in the group. The tool does not model attribution windows, match quality or consent state. Verify actual processing with test events in each platform.
