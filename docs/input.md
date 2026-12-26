# Input schema

Save UTF-8 JSON. Use one test run, GA4 destination and Meta dataset per file. Match the capture window to the ledger. A [complete example](../examples/reconciled.json) covers both platforms.

## Envelope

```json
{
  "orders": [{ "id": "T1", "currency": "USD", "net": 80, "gross": 94, "paymentMethod": "card" }],
  "expected": ["ga4", "meta"],
  "metaRevenue": "gross",
  "events": [
    {
      "platform": "ga4",
      "transaction_id": "T1",
      "currency": "USD",
      "value": 80,
      "shipping": 6,
      "tax": 8,
      "items": [{ "item_id": "A", "price": 40, "quantity": 2, "discount": 5 }]
    },
    {
      "platform": "meta",
      "orderId": "T1",
      "source": "browser",
      "name": "Purchase",
      "eventID": "p1",
      "currency": "USD",
      "value": 94
    },
    {
      "platform": "meta",
      "orderId": "T1",
      "source": "server",
      "event_name": "Purchase",
      "event_id": "p1",
      "currency": "USD",
      "value": 94
    }
  ]
}
```

- Supply an `events` array or its alias `dataLayer`. A single record or array alone also works. Empty arrays require at least one reference order.
- Omit `orders` to disable order checks. An explicit empty ledger makes all keyed purchases unexpected. Each order requires a unique string `id` and a valid `currency`. Optional `net` means discounted merchandise excluding taxes and shipping. Optional `gross` is the total paid, including applicable charges. Supply these independently from your order system. Missing amounts skip those comparisons.
- `expected` defaults to both platforms. List only the platforms expected for **each** reference order. One linked Meta purchase candidate covers Meta presence. Neither channel is individually required. All submitted rows still undergo validation.
- `metaRevenue` is optional, either `gross` or `net`. Without it, Meta pair checks still run but no order amount is inferred.
- All amounts are finite nonnegative JSON numbers in major units. Currency uses uppercase codes supported by the runtime's `Intl.supportedValuesOf('currency')`. Comparisons round to currency display precision using `Intl.NumberFormat`. This is a diagnostic comparison using JavaScript numbers, unsuitable for ledger arithmetic.
- IDs are nonblank, case-sensitive strings. Replace originals with deterministic synthetic keys before inspection. Different keys must stay different. `paymentMethod` is optional on orders and events. Use the same vocabulary on both sides. Only explicit labels participate.

## Event rows

| Record   | Fields                                                                                                                                                                                                                                                                     |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GA4      | `platform: "ga4"`, optional `name: "purchase"`, `transaction_id`, `value`, `currency`, `items` and optional `shipping`, `tax`. Optional `orderId` overrides the transaction ID for ledger linkage and lets the tool detect the same transaction ID on two distinct orders. |
| GA4 item | At least one nonempty `item_id` or `item_name` string, discounted numeric `price`, optional positive `quantity` (default 1) and optional nonnegative unit `discount`. An omitted price prevents subtotal verification.                                                     |
| Meta     | `platform: "meta"`, `source` of `browser` or `server`, `orderId`, `value`, `currency`, `name` and `eventId`. Browser aliases are `event` and `eventID`. Server aliases are `event_name` and `event_id`. Prefer a single spelling for each field. Use `Purchase` exactly.   |

Normalize purchase candidates only. Flatten Meta `custom_data.value` and `custom_data.currency` to the top level and omit user data. Meta needs an explicit order key to compare channels. No pairing by amount or timing. Unknown extra fields do not appear in the report.

## dataLayer

Paste the JSON object from a push, without the JavaScript wrapper. This array includes a reset and a purchase.

```json
[
  { "ecommerce": null },
  {
    "event": "purchase",
    "ecommerce": {
      "transaction_id": "T1",
      "value": 80,
      "currency": "USD",
      "items": [{ "item_name": "Journal", "price": 40, "quantity": 2 }]
    }
  }
]
```

Resets and other named dataLayer events are skipped and counted. This adapter reads a complete `ecommerce` object on each purchase. It does not merge previous pushes or evaluate JavaScript. Keep custom `orderId` on the outer row and `paymentMethod` inside `ecommerce`.

## Output

JSON includes `orders` (count or null), `events` (aliased receipts), `ignored`, `errors`, `warnings`, `metaRevenue` and `findings`. Each finding contains `code`, `severity`, `at` (one-based positions), `message` and `fix`. A missing key displays as a dash. Aliases are stable within one report only. GA4 TX and Meta ID aliases use separate namespaces. Structural errors reject the input. Missing diagnostic fields such as a transaction ID produce findings.
