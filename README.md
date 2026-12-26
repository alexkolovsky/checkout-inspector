# Checkout Inspector

**Find out why one order becomes two conversions.**

Compare a test order with GA4, Meta Pixel and Conversions API purchase records. Spot different browser and server IDs, a replayed confirmation page or shipping counted as product revenue. Run the same checks in a terminal, in CI or in an offline browser tab.

**[Try the live demo](https://alexkolovsky.github.io/checkout-inspector/)** · Start with synthetic data. The demo runs entirely in your browser.

![A single order with two different Meta event IDs in the offline demo](docs/demo.png)

[Input formats](docs/input.md) · [Rule reference and sources](docs/rules.md) · [Mobile view](docs/mobile.png) · [HTML report](docs/report.png)

## Try it locally

Use Node.js 20+ for the CLI and Node 22.13+ or 24 for development. Try the built-in scenario without installing a global command.

```sh
npx checkout-inspector@0.1.0 demo
```

To build the demo and run the examples from source, use

```sh
git clone https://github.com/alexkolovsky/checkout-inspector.git
cd checkout-inspector
npm ci
npm run build
node dist/cli.js demo
```

Open **`dist/demo/index.html`** directly in your browser. Select a test case, change a value, paste JSON or load a redacted local file. The page works offline with no server, account or telemetry. The build produces one file you can copy to another machine.

Here is the terminal output from the built-in example.

```text
Checkout Inspector  /  1 error · 0 warnings
Event 1  Order 01  Meta Pixel  ID 01  USD 94
Event 2  Order 01  Meta CAPI  ID 02  USD 94

ERROR meta.id_mismatch · Event 1, Event 2
Browser and server IDs differ. One order could count twice.
→ Generate one ID on order completion. Pass it to Pixel and CAPI unchanged.

Check delivery and final counts in the platform tools.
Reference orders: 1. Meta order basis: gross. IDs are local aliases.
```

Change `retry-42` to `sale-42` on the server record. Both rows now show `ID 01`. That is the expected shape for a pair sent for deduplication. Check receipt and processing in Meta Test Events.

## Run your own test

Install the CLI with `npm install -g checkout-inspector`. Run the examples below from the project directory. With a local build, replace `checkout-inspector` with `node dist/cli.js` throughout.

```sh
checkout-inspector demo
checkout-inspector inspect examples/mismatch.json
checkout-inspector inspect examples/matched.json --json
checkout-inspector inspect examples/revenue.json --report html --output report.html
checkout-inspector inspect examples/reconciled.json --fail-on error
```

Reports go to stdout by default. `--output` creates a new file and refuses to overwrite an existing one. `--report terminal|html|json` selects a format. `--json` is shorthand for JSON.

| Exit | Meaning                                                                                                            |
| ---- | ------------------------------------------------------------------------------------------------------------------ |
| 0    | Completed and no requested threshold was reached. Findings alone do not fail a run.                                |
| 1    | At least one error with `--fail-on error`, or any finding with `--fail-on warning`. The report is still generated. |
| 2    | Invalid arguments, unreadable file, malformed input or failed output write.                                        |

For a GitHub Actions job in a checkout of this repository, after setting up Node and running `npm ci`, add

```yaml
- run: npm run build
- run: node dist/cli.js inspect examples/reconciled.json --json --fail-on error
```

## What to investigate

| Symptom                                                   | First experiment                                                                                                                                    |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Different IDs](examples/mismatch.json)                   | Compare the purchase key used on confirmation with the one persisted for the server worker. Reuse it on retries.                                    |
| [Matching pair](examples/matched.json)                    | Check Meta Test Events for the same dataset. Two transport records can describe one action.                                                         |
| [GA4 reports 94 instead of 80](examples/revenue.json)     | Two discounted units cost 40 each. Send 80 as `value`, 6 as shipping and 8 as tax. [See the diagnosis](docs/revenue.png).                           |
| [GA4 and Meta differ by design](examples/reconciled.json) | Set Meta to gross and compare GA4 against merchandise net. Both can pass.                                                                           |
| Wallet gets credit after cancellation                     | Open a wallet, cancel it and settle by card. Supply the final order and reported `paymentMethod` labels. Compare the payment record with the event. |

## Use in a test harness

Install the ESM package in your project with `npm install --save-dev checkout-inspector`.

```js
import { inspect, renderHtml } from 'checkout-inspector';

const report = inspect({
  event: 'purchase',
  ecommerce: {
    transaction_id: 'TEST-42',
    currency: 'USD',
    value: 80,
    items: [{ item_id: 'JOURNAL', price: 40, quantity: 2 }],
  },
});
console.log(report.findings);
const html = renderHtml(report);
```

`inspect(unknown)` accepts parsed JSON. `parseCapture(text)` hides malformed input in error messages. `renderTerminal` and `renderHtml` consume the returned report. The package is ESM with TypeScript declarations and no runtime dependencies.

## Privacy and limits

Use synthetic fixtures. Strip names, addresses, emails, IPs, cookies, payment details, tokens and Meta `user_data` **before** pasting. Replace identifiers consistently. The editor shows your input. Reports retain amounts, currency, row numbers and local aliases. Review them before sharing. Put scratch captures in ignored `local/`.

This is a local comparison of supplied records. It does not connect to a store, send events or determine whether a platform counted, attributed or billed a conversion. Use one completed purchase per reference order, one GA4 destination and one Meta dataset per capture. Split captures by destination and time window. Refunds, partial settlements and subscription renewals need separate treatment.

Use [Tag Assistant](https://support.google.com/tagassistant/answer/10039345?hl=en) to trace live Google tags and [Google’s validation server](https://developers.google.com/analytics/devguides/collection/protocol/ga4/validating-events) to validate Measurement Protocol payloads. Checkout Inspector answers a separate question about the agreement between the test order and captured records.

For an earlier check of storefront markup, [ShipCheck](https://github.com/alexkolovsky/shipcheck) looks for duplicate tag setup on a URL or local build.

## Architecture and roadmap

`src/input.ts` validates and normalizes the capture. Independent functions in `src/rules/` check common fields, GA4, Meta and the order ledger. `src/index.ts` assigns display aliases and sorts the findings. The CLI, report and demo use this same engine. The demo build bundles local code and CSS into HTML.

Next candidates are versioned import adapters, explicit refund fixtures and optional capture timestamps for diagnosing retries. [Contribute a synthetic regression case](CONTRIBUTING.md). [MIT license](LICENSE).

## Author

[Alex Kolovskiy](https://kolovsky.dev/), lead software engineer specializing in ecommerce, checkout and payments. Read about [GA4 and Meta purchase tracking](https://kolovsky.dev/work/purchase-tracking/) and [wallet payment attribution](https://kolovsky.dev/work/wallets/). Try the [checkout checklist](https://kolovsky.dev/checkout-check/) or [discuss a tracking issue](https://kolovsky.dev/contact/?utm_source=github&utm_medium=referral&utm_campaign=checkout-inspector).
